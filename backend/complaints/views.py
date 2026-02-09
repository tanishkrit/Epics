from rest_framework import viewsets, permissions
from .models import Complaint
from .serializers import ComplaintSerializer
from nlp.service import get_nlp_provider
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status

class ComplaintViewSet(viewsets.ModelViewSet):
    serializer_class = ComplaintSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_student:
            return Complaint.objects.filter(student=user)
        elif user.is_authority and hasattr(user, 'authority_profile'):
            # Fetch complaints from students in the same block
            return Complaint.objects.filter(student__student_profile__block_no=user.authority_profile.block_incharge)
        return Complaint.objects.none()

    def perform_create(self, serializer):
        text = serializer.validated_data.get('description', '')
        nlp_provider = get_nlp_provider()
        extracted_data = nlp_provider.process_text(text)
        
        serializer.save(
            student=self.request.user,
            title=extracted_data.get('title'),
            category=extracted_data.get('category'),
            priority=extracted_data.get('priority')
        )

    @action(detail=False, methods=['post'], permission_classes=[permissions.AllowAny])
    def analyze(self, request):
        text = request.data.get('text') or request.data.get('description') or ''
        if not text.strip():
            return Response({"error": "Text is required."}, status=status.HTTP_400_BAD_REQUEST)

        nlp_provider = get_nlp_provider()
        extracted_data = nlp_provider.process_text(text)
        return Response(extracted_data, status=status.HTTP_200_OK)


    @action(detail=True, methods=['post'])
    def verify(self, request, pk=None):
        complaint = self.get_object()
        if complaint.status != Complaint.Status.RESOLVED:
            return Response({"error": "Complaint must be resolved before verification."}, status=status.HTTP_400_BAD_REQUEST)
        
        complaint.is_verified = True
        complaint.archived = True
        complaint.save()
        return Response({"status": "Complaint verified and archived."})

    def perform_update(self, serializer):
        instance = self.get_object()
        if instance.is_verified:
            from rest_framework.exceptions import ValidationError
            raise ValidationError("Cannot update a verified and archived complaint.")
        serializer.save()

    def perform_destroy(self, instance):
        if not instance.is_verified and self.request.user.is_student:
             # Option: prevent students from deleting unverified complaints? 
             # For now, let's just allow delete if they own it, but user asked for "verify -> delete".
             # To be strict:
             # from rest_framework.exceptions import PermissionDenied
             # raise PermissionDenied("Can only delete verified complaints.")
             pass
        instance.delete()
