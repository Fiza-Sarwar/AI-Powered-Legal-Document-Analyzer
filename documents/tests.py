from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from documents.models import Document


class UserAuthAndIsolationTests(APITestCase):
    def setUp(self):
        self.user_a = User.objects.create_user(
            username='user_a',
            password='Password123!',
            email='usera@example.com'
        )
        self.user_b = User.objects.create_user(
            username='user_b',
            password='Password123!',
            email='userb@example.com'
        )

        self.doc_a = Document.objects.create(
            user=self.user_a,
            title='User A Contract.pdf'
        )
        self.doc_b = Document.objects.create(
            user=self.user_b,
            title='User B Contract.pdf'
        )
        self.doc_public = Document.objects.create(
            user=None,
            title='Public Contract.pdf'
        )

    def test_user_registration(self):
        url = reverse('auth-register')
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'StrongPassword123!'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', response.data)
        self.assertIn('access', response.data['tokens'])
        self.assertEqual(response.data['user']['username'], 'newuser')

    def test_user_login_jwt(self):
        url = reverse('auth-login')
        data = {
            'username': 'user_a',
            'password': 'Password123!'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_user_a_data_isolation(self):
        self.client.force_authenticate(user=self.user_a)
        url = reverse('document-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        titles = [doc['title'] for doc in response.data]
        self.assertIn('User A Contract.pdf', titles)
        self.assertNotIn('User B Contract.pdf', titles)

    def test_user_b_data_isolation(self):
        self.client.force_authenticate(user=self.user_b)
        url = reverse('document-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        titles = [doc['title'] for doc in response.data]
        self.assertIn('User B Contract.pdf', titles)
        self.assertNotIn('User A Contract.pdf', titles)

    def test_unauthenticated_user_isolation(self):
        url = reverse('document-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        titles = [doc['title'] for doc in response.data]
        self.assertIn('Public Contract.pdf', titles)
        self.assertNotIn('User A Contract.pdf', titles)
        self.assertNotIn('User B Contract.pdf', titles)
