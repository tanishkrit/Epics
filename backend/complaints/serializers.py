from rest_framework import serializers
from .models import Complaint
from users.serializers import UserSerializer

class ComplaintSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    
    class Meta:
        model = Complaint
        fields = ['id', 'student', 'title', 'description', 'category', 'priority', 'status', 'is_verified', 'archived', 'created_at', 'updated_at']
        read_only_fields = ['student', 'created_at', 'updated_at', 'priority', 'category', 'title'] # Title/Category/Priority extracted by NLP
