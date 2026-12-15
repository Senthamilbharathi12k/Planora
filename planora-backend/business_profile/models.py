
from django.conf import settings
from django.db import models


class BusinessProfile(models.Model):

    BUSINESS_TYPE_CHOICES = [
    ('Cafe', 'Cafe'),
    ('Retail', 'Retail'),
    ('Food & Beverage', 'Food & Beverage'),
    ('Healthcare', 'Healthcare'),
    ('Education', 'Education'),
    ('Technology', 'Technology'),
    ('Manufacturing', 'Manufacturing'),
    ('Professional Services', 'Professional Services'),
    ('Hospitality', 'Hospitality'),
    ('Beauty & Wellness', 'Beauty & Wellness'),
    ('Other', 'Other'),
    ]

    CATEGORY_CHOICES = [
    # Cafe
    ('Coffee & Beverages', 'Coffee & Beverages'),
    ('Bakery & Cafe', 'Bakery & Cafe'),
    ('Desserts & Ice Cream', 'Desserts & Ice Cream'),
    ('Fast Food Cafe', 'Fast Food Cafe'),
    ('Multi-Cuisine Cafe', 'Multi-Cuisine Cafe'),

    # Retail
    ('Clothing & Apparel', 'Clothing & Apparel'),
    ('Electronics', 'Electronics'),
    ('Grocery & Supermarket', 'Grocery & Supermarket'),
    ('Home & Furniture', 'Home & Furniture'),
    ('Beauty & Personal Care', 'Beauty & Personal Care'),

    # Food & Beverage
    ('Restaurant', 'Restaurant'),
    ('Bakery', 'Bakery'),
    ('Catering', 'Catering'),
    ('Food Truck', 'Food Truck'),
    ('Juice & Snacks', 'Juice & Snacks'),

    # Healthcare
    ('Clinic', 'Clinic'),
    ('Pharmacy', 'Pharmacy'),
    ('Diagnostic Centre', 'Diagnostic Centre'),
    ('Dental Care', 'Dental Care'),
    ('Wellness Centre', 'Wellness Centre'),

    # Education
    ('Coaching Centre', 'Coaching Centre'),
    ('Training Institute', 'Training Institute'),
    ('School', 'School'),
    ('Skill Development', 'Skill Development'),
    ('Online Education', 'Online Education'),

    # Technology
    ('Software Development', 'Software Development'),
    ('IT Services', 'IT Services'),
    ('SaaS / Product', 'SaaS / Product'),
    ('Hardware & Networking', 'Hardware & Networking'),
    ('Cybersecurity', 'Cybersecurity'),

    # Manufacturing
    ('Food Processing', 'Food Processing'),
    ('Textile & Garments', 'Textile & Garments'),
    ('Electronics Manufacturing', 'Electronics Manufacturing'),
    ('Furniture Manufacturing', 'Furniture Manufacturing'),
    ('Packaging', 'Packaging'),

    # Professional Services
    ('Consulting', 'Consulting'),
    ('Accounting & Finance', 'Accounting & Finance'),
    ('Legal Services', 'Legal Services'),
    ('Marketing & Advertising', 'Marketing & Advertising'),
    ('Design Services', 'Design Services'),

    # Hospitality
    ('Hotel', 'Hotel'),
    ('Resort', 'Resort'),
    ('Guest House', 'Guest House'),
    ('Event Venue', 'Event Venue'),
    ('Travel Services', 'Travel Services'),

    # Beauty & Wellness
    ('Salon', 'Salon'),
    ('Spa', 'Spa'),
    ('Fitness Centre', 'Fitness Centre'),
    ('Yoga Studio', 'Yoga Studio'),
    ('Beauty Clinic', 'Beauty Clinic'),

    # Other
    ('Other Services', 'Other Services'),
    ('Startup', 'Startup'),
    ('General Business', 'General Business'),
]

    FACILITY_CHOICES = [
        ('Office Space', 'Office Space'),
        ('Customer / Client Area', 'Customer / Client Area'),
        ('Storage / Warehouse', 'Storage / Warehouse'),
        ('Parking Facility', 'Parking Facility'),
        ('Internet & Wi-Fi', 'Internet & Wi-Fi'),
        ('Security System', 'Security System'),
        ('Computer & IT Setup', 'Computer & IT Setup'),
        ('Inventory / Stock Area', 'Inventory / Stock Area'),
        ('Delivery / Loading Area', 'Delivery / Loading Area'),
        ('Restroom Facility', 'Restroom Facility'),
        ('Meeting / Conference Room', 'Meeting / Conference Room'),
        ('Power Backup', 'Power Backup'),
        ('Reception / Front Desk', 'Reception / Front Desk'),
        ('Staff / Employee Area', 'Staff / Employee Area'),
        ('Waiting Area', 'Waiting Area'),
        ('Product Display / Showroom', 'Product Display / Showroom'),
        ('Billing / Cash Counter', 'Billing / Cash Counter'),
        ('Customer Service Desk', 'Customer Service Desk'),
        ('Production / Work Area', 'Production / Work Area'),
        ('Equipment / Machinery', 'Equipment / Machinery'),
        ('Packaging Area', 'Packaging Area'),
        ('Quality Control / Inspection Area', 'Quality Control / Inspection Area'),
        ('Fire Safety Equipment', 'Fire Safety Equipment'),
        ('First Aid / Medical Room', 'First Aid / Medical Room'),
        ('Pantry / Break Room', 'Pantry / Break Room'),
        ('Cleaning / Maintenance Area', 'Cleaning / Maintenance Area'),
        ('Waste Management Area', 'Waste Management Area'),
        ('Signage / Branding', 'Signage / Branding'),
        ('Accessibility / Wheelchair Access', 'Accessibility / Wheelchair Access'),
        ('Server / Network Room', 'Server / Network Room'),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='business_profile'
    )

    business_name = models.CharField(
        max_length=150
    )

    business_type = models.CharField(
    max_length=100,
    choices=BUSINESS_TYPE_CHOICES,
    default='Cafe'
    )

    category = models.CharField(
        max_length=100,
        choices=CATEGORY_CHOICES
    )

    description = models.TextField(
        blank=True,
        default=''
    )

    city = models.CharField(
        max_length=100
    )

    state = models.CharField(
        max_length=100
    )

    seating_capacity = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    space_size = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    facilities = models.JSONField(
        default=list,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = 'business_profiles'
        verbose_name = 'Business Profile'
        verbose_name_plural = 'Business Profiles'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.business_name} - {self.user.email}'
