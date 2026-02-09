from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _

class User(AbstractUser):
    is_student = models.BooleanField(default=False)
    is_authority = models.BooleanField(default=False)

class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    reg_number = models.CharField(max_length=20, unique=True)
    block_no = models.CharField(max_length=10)
    room_no = models.CharField(max_length=10, help_text="Format: Wing-FloorRoom (e.g. A-101)")
    mobile = models.CharField(max_length=15, blank=True, null=True)
    college_email = models.EmailField(unique=True)

    def __str__(self):
        return self.reg_number

class AuthorityProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='authority_profile')
    emp_id = models.CharField(max_length=20, unique=True)
    block_incharge = models.CharField(max_length=10)
    mobile = models.CharField(max_length=15, blank=True, null=True)
    university_email = models.EmailField(unique=True)

    def __str__(self):
        return self.emp_id
