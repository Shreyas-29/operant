import jwt
from django.contrib.auth.models import User
from django.utils.deprecation import MiddlewareMixin

class ClerkAuthMiddleware(MiddlewareMixin):
    def process_request(self, request):
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            try:
                # Decode WITHOUT verifying signature for speed/dev simplicity
                # In production, verify against Clerk's public key
                decoded = jwt.decode(token, options={"verify_signature": False})
                
                # Clerk JWTs: 'sub' is the unique User ID (stable), 'email' is optional.
                sub = decoded.get('sub')
                
                # Check ALL possible keys that might contain the email
                # If you named your claim something else in Clerk, add it here!
                email = (
                    decoded.get('email') or 
                    decoded.get('email_address') or 
                    decoded.get('primary_email') or
                    decoded.get('external_id')
                )
                
                if not email:
                    print("DIAGNOSTIC: No email found in JWT. Please ensure your Clerk JWT template includes 'email' claim.")
                
                if not sub:
                    print("Auth Warning: No 'sub' found in token.")
                    return

                # Use 'sub' as the primary identifier (username) in Django
                # This is more stable than email and always exists in Clerk tokens
                user, created = User.objects.get_or_create(
                    username=sub,
                    defaults={'email': email or ''}
                )
                
                if created:
                    user.set_unusable_password()
                    user.save()
                    print(f"Auth: Created new user for sub {sub}")
                elif email and user.email != email:
                    # Update email if it changed in Clerk
                    user.email = email
                    user.save()
                
                request.user = user
                print(f"Auth: Authenticated user {user.username} ({user.email})")
            except Exception as e:
                print(f"Auth Error: {e}")
                # Don't crash, just leave request.user as AnonymousUser
