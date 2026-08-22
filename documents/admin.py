from django.contrib import admin
from .models import Document, RelevantCase


class RelevantCaseInline(admin.TabularInline):
    model = RelevantCase
    extra = 1


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'risk_zone',
        'risk_score',
        'ai_confidence',
        'progress_percentage',
        'analyzed_date',
        'uploaded_at',
    )
    list_filter = ('risk_zone', 'clause_type', 'stage')
    search_fields = ('title', 'clause_type', 'impact', 'recommendation')
    inlines = [RelevantCaseInline]


@admin.register(RelevantCase)
class RelevantCaseAdmin(admin.ModelAdmin):
    list_display = (
        'case_name',
        'document',
        'jurisdiction',
        'year',
        'relevance_score',
        'clause_match',
        'outcome',
    )
    list_filter = ('jurisdiction', 'outcome', 'year')
    search_fields = ('case_name', 'clause_match', 'document__title')
