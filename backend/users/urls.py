from django.urls import path
from .views import StudentRegistrationView, AuthorityRegistrationView, CustomTokenObtainPairView

urlpatterns = [
    path('register/student/', StudentRegistrationView.as_view(), name='register-student'),
    path('register/authority/', AuthorityRegistrationView.as_view(), name='register-authority'),
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
]
