
from django.db import models
from django.conf import settings


class FinancialPlan(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="financial_plans"
    )

    business_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    # Initial Investment
    initial_investment = models.JSONField(
        default=dict,
        blank=True
    )

    # Current Business Details
    current_daily_customers = models.PositiveIntegerField(
        default=0
    )

    current_average_bill = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    current_working_days = models.PositiveIntegerField(
        default=26
    )

    current_monthly_expenses = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    # Projected Business Details
    projected_daily_customers = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    projected_average_bill = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    projected_working_days = models.PositiveIntegerField(
        default=26
    )

    projected_monthly_expenses = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    # Additional Calculator Data
    staff_details = models.JSONField(
        default=list,
        blank=True
    )

    expense_details = models.JSONField(
        default=dict,
        blank=True
    )

    selected_scenario = models.CharField(
        max_length=50,
        default="current"
    )

    # Calculated Results
    monthly_revenue = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=0
    )

    monthly_profit = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=0
    )

    break_even_customers = models.PositiveIntegerField(
        default=0
    )

    recovery_months = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"Financial Plan - {self.business_name or self.user}"
