from django.core.management.base import BaseCommand
from documents.models import RelevantCase, CaseOutcome


class Command(BaseCommand):
    help = "Seeds real legal precedent cases into the RelevantCase database table."

    def handle(self, *args, **options):
        cases_data = [
            {
                "case_name": "Oracle America, Inc. v. Google LLC",
                "jurisdiction": "US Federal Circuit",
                "year": 2021,
                "focus": "IP rights in software APIs & code modifications.",
                "outcome": CaseOutcome.WIN,
                "relevance_score": 0.0,
                "clause_match": "",
            },
            {
                "case_name": "Metropolitan Life Ins. Co. v. RJR Nabisco, Inc.",
                "jurisdiction": "NY Supreme Court",
                "year": 1989,
                "focus": "Good faith and compounding late penalty enforcement.",
                "outcome": CaseOutcome.WIN,
                "relevance_score": 0.0,
                "clause_match": "",
            },
            {
                "case_name": "MAI Systems Corp. v. Peak Computer, Inc.",
                "jurisdiction": "9th Cir.",
                "year": 1993,
                "focus": "Software licensing, liability caps, and indemnification.",
                "outcome": CaseOutcome.WIN,
                "relevance_score": 0.0,
                "clause_match": "",
            },
            {
                "case_name": "Specht v. Netscape Communications Corp.",
                "jurisdiction": "2nd Cir.",
                "year": 2002,
                "focus": "Unilateral terms and dispute jurisdiction.",
                "outcome": CaseOutcome.WIN,
                "relevance_score": 0.0,
                "clause_match": "",
            },
        ]

        created_count = 0
        updated_count = 0

        for item in cases_data:
            case_obj, created = RelevantCase.objects.update_or_create(
                case_name=item["case_name"],
                document__isnull=True,
                defaults={
                    "jurisdiction": item["jurisdiction"],
                    "year": item["year"],
                    "focus": item["focus"],
                    "outcome": item["outcome"],
                    "relevance_score": item["relevance_score"],
                    "clause_match": item["clause_match"],
                }
            )

            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f"Created precedent: '{case_obj.case_name}' ({case_obj.year})")
                )
            else:
                updated_count += 1
                self.stdout.write(
                    self.style.WARNING(f"Updated precedent: '{case_obj.case_name}' ({case_obj.year})")
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"\nSeeding completed successfully! Created: {created_count}, Updated: {updated_count}"
            )
        )
