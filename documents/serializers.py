from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Document, RelevantCase, RiskZone, CaseOutcome


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password_confirm = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'password_confirm', 'first_name', 'last_name']

    def validate(self, attrs):
        if 'password_confirm' in attrs and attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm', None)
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', '')
        )
        return user


class RelevantCaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = RelevantCase
        fields = [
            'id',
            'case_name',
            'jurisdiction',
            'year',
            'relevance_score',
            'clause_match',
            'focus',
            'outcome',
        ]


class DocumentSerializer(serializers.ModelSerializer):
    relevant_cases = RelevantCaseSerializer(many=True, read_only=True)
    risk_zone_display = serializers.CharField(source='get_risk_zone_display', read_only=True)
    file_name = serializers.SerializerMethodField()
    user_username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Document
        fields = [
            'id',
            'user',
            'user_username',
            'title',
            'file',
            'file_name',
            'uploaded_at',
            'analyzed_date',
            'pages_count',
            'risk_score',
            'compliance_score',
            'risk_tags',
            'risk_zone',
            'risk_zone_display',
            'clause_type',
            'impact',
            'recommendation',
            'ai_confidence',
            'progress_percentage',
            'last_edited',
            'last_edited_by',
            'stage',
            'relevant_cases',
        ]

    def get_file_name(self, obj):
        if obj.file:
            return obj.file.name.split('/')[-1]
        return obj.title
