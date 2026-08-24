import os
from django.utils import timezone
from django.db import transaction
from django.contrib.auth.models import User
from rest_framework import status, generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Document, RelevantCase, RiskZone, CaseOutcome
from .serializers import DocumentSerializer, UserSerializer, UserRegisterSerializer
from .services import (
    extract_pdf_text,
    analyze_legal_document_with_gemini,
    safe_int,
    safe_float,
    normalize_risk_zone,
)


class RegisterView(generics.CreateAPIView):
    """
    POST /api/auth/register/
    Registers a new user and returns user details along with JWT access and refresh tokens.
    """
    serializer_class = UserRegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        }, status=status.HTTP_201_CREATED)


class DocumentUploadView(APIView):
    """
    POST /api/documents/upload/
    Handles PDF document upload, magic-byte validation, text extraction, Gemini AI analysis,
    atomic SQL storage, user linkage, and error rollback.
    """
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request, *args, **kwargs):
        uploaded_file = request.FILES.get('file')

        if not uploaded_file:
            return Response(
                {"error": "No file uploaded. Please include a 'file' field in multipart data."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 1. Extension check
        if not uploaded_file.name.lower().endswith('.pdf'):
            return Response(
                {"error": "Invalid file format. Only PDF documents (.pdf) are currently supported."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 2. Magic Bytes PDF Header Validation (%PDF-)
        try:
            file_header = uploaded_file.read(1024)
            uploaded_file.seek(0)  # Reset cursor for downstream saving
            if not file_header.startswith(b'%PDF-'):
                return Response(
                    {"error": "Invalid file content. The file header does not match a valid PDF document."},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except Exception as e:
            return Response(
                {"error": f"Failed to inspect file header: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
            )

        document = None
        try:
            # 3. Save initial Document model & file linked to logged-in user
            user = request.user if request.user and request.user.is_authenticated else None
            title = request.data.get('title', uploaded_file.name)
            document = Document.objects.create(
                user=user,
                title=title,
                file=uploaded_file,
                progress_percentage=10,
                stage="Text Extraction"
            )

            # 4. Extract PDF text & page count
            extracted_text, pages_count = extract_pdf_text(document.file.path)
            document.pages_count = pages_count
            document.stage = "AI Analysis"
            document.progress_percentage = 40
            document.save()

            # 5. Call Gemini AI Service
            ai_results = analyze_legal_document_with_gemini(
                document_text=extracted_text,
                filename=document.title
            )

            # 6. Safe Parsing & Normalization
            raw_risk_score = safe_float(ai_results.get('risk_score'), 2.5)
            raw_risk_zone = ai_results.get('risk_zone', '')
            risk_zone = normalize_risk_zone(raw_risk_zone, raw_risk_score)

            document.risk_score = raw_risk_score
            document.compliance_score = max(
                0.0,
                min(100.0, safe_float(ai_results.get('compliance_score'), 100.0 - (raw_risk_score * 10)))
            )
            document.risk_zone = risk_zone
            document.clause_type = str(ai_results.get('clause_type', 'General Contract'))
            raw_risk_tags = ai_results.get('risk_tags', [])
            document.risk_tags = raw_risk_tags if isinstance(raw_risk_tags, list) else [str(raw_risk_tags)]
            document.impact = str(ai_results.get('impact', ''))
            document.recommendation = str(ai_results.get('recommendation', ''))
            document.ai_confidence = safe_float(ai_results.get('ai_confidence'), 90.0)
            document.progress_percentage = 100
            document.stage = "Completed"
            document.analyzed_date = timezone.now()
            document.save()

            # 7. Create RelevantCase records with safe types
            relevant_cases_data = ai_results.get('relevant_cases', [])
            valid_outcomes = [choice[0] for choice in CaseOutcome.choices]

            for case_data in relevant_cases_data:
                outcome_raw = str(case_data.get('outcome', 'Win')).capitalize()
                outcome = outcome_raw if outcome_raw in valid_outcomes else CaseOutcome.WIN

                RelevantCase.objects.create(
                    document=document,
                    case_name=str(case_data.get('case_name', 'Precedent Case')),
                    jurisdiction=str(case_data.get('jurisdiction', 'US')),
                    year=safe_int(case_data.get('year'), timezone.now().year),
                    relevance_score=safe_float(case_data.get('relevance_score'), 85.0),
                    clause_match=str(case_data.get('clause_match', '')),
                    outcome=outcome
                )

            # 8. Return response
            serializer = DocumentSerializer(document)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except ValueError as ve:
            if document:
                if document.file and os.path.exists(document.file.path):
                    try:
                        os.remove(document.file.path)
                    except OSError:
                        pass
                document.delete()
            return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            if document:
                if document.file and os.path.exists(document.file.path):
                    try:
                        os.remove(document.file.path)
                    except OSError:
                        pass
                document.delete()
            return Response(
                {"error": f"An unexpected error occurred while processing the document: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class DocumentListView(generics.ListAPIView):
    """
    GET /api/documents/
    Retrieves analyzed legal documents belonging to the currently authenticated user.
    """
    serializer_class = DocumentSerializer

    def get_queryset(self):
        user = self.request.user
        if user and user.is_authenticated:
            return Document.objects.filter(user=user).order_by('-uploaded_at')
        return Document.objects.filter(user__isnull=True).order_by('-uploaded_at')


class DocumentDetailView(generics.RetrieveAPIView):
    """
    GET /api/documents/<int:pk>/
    Retrieves detailed breakdown for a specific legal document belonging to the user.
    """
    serializer_class = DocumentSerializer

    def get_queryset(self):
        user = self.request.user
        if user and user.is_authenticated:
            return Document.objects.filter(user=user)
        return Document.objects.filter(user__isnull=True)
