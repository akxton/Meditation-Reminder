from django.db import models
from django.contrib.auth.models import User

class Medication(models.Model):
      user = models.ForeignKey(User, on_delete=models.CASCADE)
      name = models.CharField(max_length=100)
      dosage = models.CharField(max_length=50)
      time = models.TimeField()
      start_date = models.DateField()
      end_date = models.DateField()
      status = models.CharField(max_length=10, choices=[('Upcoming', 'Upcoming'), ('Taken', 'Taken')], default='Upcoming')

      class Meta:
          ordering = ['time']

      def __str__(self):
          return self.name