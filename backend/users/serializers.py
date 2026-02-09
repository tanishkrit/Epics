from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import StudentProfile, AuthorityProfile

User = get_user_model()

class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = ['reg_number', 'block_no', 'room_no', 'mobile', 'college_email']

class AuthorityProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuthorityProfile
        fields = ['emp_id', 'block_incharge', 'mobile', 'university_email']

class UserSerializer(serializers.ModelSerializer):
    student_profile = StudentProfileSerializer(read_only=True)
    authority_profile = AuthorityProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_student', 'is_authority', 'student_profile', 'authority_profile']

class StudentRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    profile = StudentProfileSerializer(source='student_profile')

    class Meta:
        model = User
        fields = ['username', 'password', 'profile']

    def create(self, validated_data):
        profile_data = validated_data.pop('student_profile')
        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password'],
            is_student=True,
            email=profile_data.get('college_email')
        )
        StudentProfile.objects.create(user=user, **profile_data)
        return user

class AuthorityRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    profile = AuthorityProfileSerializer(source='authority_profile')

    class Meta:
        model = User
        fields = ['username', 'password', 'profile']

    def create(self, validated_data):
        profile_data = validated_data.pop('authority_profile')
        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password'],
            is_authority=True,
            email=profile_data.get('university_email')
        )
        AuthorityProfile.objects.create(user=user, **profile_data)
        return user
