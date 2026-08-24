from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator


class RiskZone(models.TextChoices):
    LOW = 'LOW', 'Low Risk'
    MEDIUM = 'MEDIUM', 'Medium Risk'
    HIGH = 'HIGH', 'High Risk'
    CRITICAL = 'CRITICAL', 'Critical Risk'


class CaseOutcome(models.TextChoices):
    WIN = 'Win', 'Win'
    LOSS = 'Loss', 'Loss'
    SETTLED = 'Settled', 'Settled'


class Document(models.Model):
    """
    Model representing a legal document uploaded for AI analysis in LegalInspect.
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='documents',
        help_text="The authenticated user who uploaded this document"
    )
    title = models.CharField(
        max_length=255,
        help_text="Name or title of the uploaded legal document (e.g., NDA_v3.2_Draft.pdf)"
    )
    file = models.FileField(
        upload_to='legal_documents/%Y/%m/',
        help_text="Uploaded PDF or DOCX file"
    )
    uploaded_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when the document was initially uploaded"
    )
    analyzed_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Timestamp when AI analysis completed"
    )
    pages_count = models.PositiveIntegerField(
        default=0,
        help_text="Total number of pages analyzed"
    )
    risk_score = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)],
        help_text="Calculated AI Risk Score (e.g., 2.3 out of 10 or percentage)"
    )
    compliance_score = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)],
        help_text="AI-calculated contract compliance percentage"
    )
    risk_tags = models.JSONField(
        default=list,
        blank=True,
        help_text="Risk clauses or tags identified by the AI analysis"
    )
    risk_zone = models.CharField(
        max_length=20,
        choices=RiskZone.choices,
        default=RiskZone.LOW,
        help_text="Risk classification category (Low, Medium, High, Critical)"
    )
    clause_type = models.CharField(
        max_length=150,
        blank=True,
        help_text="Primary clause type identified (e.g., License / IP, Confidentiality)"
    )
    impact = models.TextField(
        blank=True,
        help_text="Summary of legal impact or potential exposure"
    )
    recommendation = models.TextField(
        blank=True,
        help_text="AI suggested recommendation or rewrite note"
    )
    ai_confidence = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)],
        help_text="AI confidence percentage score (e.g. 92.0%)"
    )
    progress_percentage = models.PositiveIntegerField(
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="AI review completion progress percentage (0 - 100%)"
    )
    last_edited = models.DateTimeField(
        auto_now=True,
        help_text="Timestamp when document details were last updated"
    )
    last_edited_by = models.CharField(
        max_length=150,
        blank=True,
        null=True,
        help_text="User or associate who last edited the document summary"
    )
    stage = models.CharField(
        max_length=100,
        default="Clause Analysis",
        help_text="Current analysis phase/stage"
    )

    class Meta:
        ordering = ['-uploaded_at']
        verbose_name = "Legal Document"
        verbose_name_plural = "Legal Documents"

    def __str__(self):
        return f"{self.title} ({self.get_risk_zone_display()})"


class RelevantCase(models.Model):
    """
    Model representing legal precedents and case matches associated with a document.
    """
    document = models.ForeignKey(
        Document,
        on_delete=models.CASCADE,
        related_name='relevant_cases',
        null=True,
        blank=True,
        help_text="The analyzed document this legal case precedent is matched with"
    )
    case_name = models.CharField(
        max_length=255,
        help_text="Title or party names of the legal case (e.g., Nova Systems Corp)"
    )
    jurisdiction = models.CharField(
        max_length=100,
        help_text="Legal jurisdiction code or name (e.g., UK, EU, US)"
    )
    year = models.PositiveIntegerField(
        help_text="Year of legal ruling or settlement"
    )
    relevance_score = models.FloatField(
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(100.0)],
        help_text="Percentage match relevance score (e.g., 93.0 for 93%)"
    )
    clause_match = models.CharField(
        max_length=100,
        blank=True,
        help_text="Specific clause matched (e.g., Clause 5.1)"
    )
    focus = models.TextField(
        blank=True,
        default="",
        help_text="Core legal focus, holding, or principle of the precedent case"
    )
    outcome = models.CharField(
        max_length=20,
        choices=CaseOutcome.choices,
        default=CaseOutcome.WIN,
        help_text="Historical outcome of the precedent case (Win, Loss, Settled)"
    )

    class Meta:
        ordering = ['-relevance_score']
        verbose_name = "Relevant Case Precedent"
        verbose_name_plural = "Relevant Case Precedents"

    def __str__(self):
        return f"{self.case_name} ({self.jurisdiction}, {self.year}) - {self.relevance_score}%"
