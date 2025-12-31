import logging
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import Medication
from .serializers import MedicationSerializer
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from rest_framework.views import APIView

  # Set up logging
logger = logging.getLogger(__name__)

class MedicationListCreate(generics.ListCreateAPIView):
      permission_classes = [IsAuthenticated]
      queryset = Medication.objects.all()
      serializer_class = MedicationSerializer

      def perform_create(self, serializer):
          serializer.save(user=self.request.user)

      def get_queryset(self):
          return Medication.objects.filter(user=self.request.user)

class MedicationRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
      permission_classes = [IsAuthenticated]
      queryset = Medication.objects.all()
      serializer_class = MedicationSerializer

      def get_queryset(self):
          return Medication.objects.filter(user=self.request.user)

class UserLogin(APIView):
      permission_classes = [AllowAny]

      def post(self, request):
          logger.info("Login attempt for username: %s", request.data.get('username'))
          username = request.data.get('username')
          password = request.data.get('password')
          user = authenticate(request, username=username, password=password)
          if user:
              login(request, user)  # For session-based auth (optional)
              token, _ = Token.objects.get_or_create(user=user)
              logger.info("Login successful for user: %s", username)
              return Response({'token': token.key}, status=status.HTTP_200_OK)
          logger.warning("Login failed for username: %s", username)
          return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

class UserLogout(APIView):
      permission_classes = [IsAuthenticated]

      def post(self, request):
          logger.info("Logout attempt for user: %s", request.user.username)
          logout(request)
          logger.info("Logout successful for user: %s", request.user.username)
          return Response({'message': 'Successfully logged out'}, status=status.HTTP_200_OK)

class UserRegister(APIView):
      permission_classes = [AllowAny]  # Allow unauthenticated users to register

      def post(self, request):
          logger.info("Registration attempt for username: %s", request.data.get('username'))
          username = request.data.get('username')
          email = request.data.get('email')
          password = request.data.get('password')
          if not all([username, email, password]):
              logger.warning("Registration failed: Missing fields for username: %s", username)
              return Response({'error': 'All fields (username, email, password) are required'}, status=status.HTTP_400_BAD_REQUEST)
          if User.objects.filter(username=username).exists():
              logger.warning("Registration failed: Username %s already exists", username)
              return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)
          user = User.objects.create_user(username=username, email=email, password=password)
          login(request, user)  # Optional: Logs in user after registration
          token, _ = Token.objects.get_or_create(user=user)
          logger.info("Registration successful for user: %s", username)
          return Response({'token': token.key, 'user_id': user.id}, status=status.HTTP_201_CREATED)