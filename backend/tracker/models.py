from django.conf import settings
from django.db import models


class Client(models.Model):
    name = models.CharField(max_length=150, unique=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="clients_created"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Target(models.Model):
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name="targets")
    platform = models.CharField(max_length=100)
    target = models.PositiveIntegerField(default=0)
    notes = models.CharField(max_length=255, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="targets_created"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["client__name", "platform"]

    def __str__(self):
        return f"{self.client} — {self.platform}"


class DailyEntry(models.Model):
    STATUS_CHOICES = [
        ("Published", "Published"),
        ("Pending", "Pending"),
        ("Scheduled", "Scheduled"),
        ("In Progress", "In Progress"),
    ]

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="daily_entries")
    date = models.DateField()
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name="daily_entries")
    platform = models.CharField(max_length=100)
    description = models.CharField(max_length=500)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    link = models.CharField(max_length=500, blank=True)
    notes = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-id"]

    def __str__(self):
        return f"{self.date} — {self.client} — {self.platform}"


class SeoEntry(models.Model):
    STATUS_CHOICES = [
        ("Completed", "Completed"),
        ("Pending", "Pending"),
        ("In Progress", "In Progress"),
    ]

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="seo_entries")
    date = models.DateField()
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name="seo_entries")
    seo_type = models.CharField(max_length=100)
    qty = models.PositiveIntegerField(default=1)
    description = models.CharField(max_length=500)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    link = models.CharField(max_length=500, blank=True)
    notes = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-id"]
        verbose_name_plural = "SEO entries"

    def __str__(self):
        return f"{self.date} — {self.client} — {self.seo_type}"


class Task(models.Model):
    PRIORITY_CHOICES = [("High", "High"), ("Medium", "Medium"), ("Low", "Low")]
    INVOICE_CHOICES = [
        ("Not Required", "Not Required"),
        ("Pending", "Pending"),
        ("Partially Paid", "Partially Paid"),
        ("Paid", "Paid"),
    ]

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="tasks")
    task_code = models.CharField(max_length=20, db_index=True, blank=True)
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name="tasks")
    campaign = models.CharField(max_length=200, blank=True)
    platform = models.CharField(max_length=100, blank=True)
    task_type = models.CharField(max_length=100, blank=True)
    title = models.CharField(max_length=255)
    brief = models.TextField(blank=True)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default="Medium")
    assigned_to = models.CharField(max_length=150, blank=True)
    requested_by = models.CharField(max_length=150, blank=True)
    start_date = models.DateField(null=True, blank=True)
    due_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=30, default="Not Started")
    pillar = models.CharField(max_length=100, blank=True)
    format = models.CharField(max_length=100, blank=True)
    language = models.CharField(max_length=100, blank=True)
    copy_status = models.CharField(max_length=30, default="Pending")
    design_status = models.CharField(max_length=30, default="Pending")
    approver = models.CharField(max_length=150, blank=True)
    publish_at = models.DateTimeField(null=True, blank=True)
    cta = models.CharField(max_length=150, blank=True)
    hashtags = models.CharField(max_length=255, blank=True)
    revisions = models.PositiveIntegerField(default=0)
    asset_link = models.CharField(max_length=500, blank=True)
    post_link = models.CharField(max_length=500, blank=True)
    budget = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    kpi = models.CharField(max_length=255, blank=True)
    results = models.CharField(max_length=500, blank=True)
    notes = models.TextField(blank=True)
    invoice = models.CharField(max_length=20, choices=INVOICE_CHOICES, default="Not Required")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return self.task_code or self.title

    def save(self, *args, **kwargs):
        is_new = self._state.adding
        super().save(*args, **kwargs)
        if is_new and not self.task_code:
            self.task_code = f"TASK-{self.pk:04d}"
            super().save(update_fields=["task_code"])


class AdCampaign(models.Model):
    STATUS_CHOICES = [
        ("Active", "Active"),
        ("Paused", "Paused"),
        ("Scheduled", "Scheduled"),
        ("Completed", "Completed"),
    ]

    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="ad_campaigns")
    client = models.ForeignKey(Client, on_delete=models.CASCADE, related_name="ad_campaigns")
    platform = models.CharField(max_length=100)
    campaign_name = models.CharField(max_length=200)
    objective = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Active")
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    budget = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    amount_spent = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    leads = models.PositiveIntegerField(default=0)
    link = models.CharField(max_length=500, blank=True)
    notes = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return f"{self.client} — {self.campaign_name}"
