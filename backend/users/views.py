from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .serializers import StudentRegistrationSerializer, AuthorityRegistrationSerializer

class StudentRegistrationView(generics.CreateAPIView):
    serializer_class = StudentRegistrationSerializer
    permission_classes = [permissions.AllowAny]

class AuthorityRegistrationView(generics.CreateAPIView):
    serializer_class = AuthorityRegistrationSerializer
    permission_classes = [permissions.AllowAny]

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['is_student'] = user.is_student
        token['is_authority'] = user.is_authority
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['is_student'] = self.user.is_student
        data['is_authority'] = self.user.is_authority
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
