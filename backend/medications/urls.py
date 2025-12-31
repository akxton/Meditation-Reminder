from django.urls import path
from .views import MedicationListCreate, MedicationRetrieveUpdateDestroy, UserLogin, UserLogout, UserRegister

urlpatterns = [
      path('medications/', MedicationListCreate.as_view(), name='medication-list-create'),
      path('medications/<int:pk>/', MedicationRetrieveUpdateDestroy.as_view(), name='medication-detail'),
      path('login/', UserLogin.as_view(), name='user-login'),
      path('logout/', UserLogout.as_view(), name='user-logout'),
      path('register/', UserRegister.as_view(), name='user-register'),
  ]