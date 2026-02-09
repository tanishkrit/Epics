from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _

class Complaint(models.Model):
    class Status(models.TextChoices):
        PENDING = 'PENDING', _('Pending')
        IN_ACTION = 'IN_ACTION', _('In Action')
        RESOLVED = 'RESOLVED', _('Resolved')

    class Priority(models.TextChoices):
        LOW = 'LOW', _('Low')
        MEDIUM = 'MEDIUM', _('Medium')
        HIGH = 'HIGH', _('High')
        CRITICAL = 'CRITICAL', _('Critical') # For urgent/duplicates

    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='complaints')
    title = models.CharField(max_length=255) # Extracted by NLP or user provided
    description = models.TextField() # Original natural language input
    category = models.CharField(max_length=100, blank=True, null=True) # Extracted
    priority = models.CharField(max_length=20, choices=Priority.choices, default=Priority.LOW) # Extracted/Calculated
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    
    # Validation fields
    is_verified = models.BooleanField(default=False) # Verified by student
    archived = models.BooleanField(default=False) # Hidden after verification

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.status}"
