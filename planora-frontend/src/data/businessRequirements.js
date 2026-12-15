export const businessTypes = [
  'Cafe',
  'Retail',
  'Food & Beverage',
  'Healthcare',
  'Education',
  'Technology',
  'Manufacturing',
  'Professional Services',
  'Hospitality',
  'Beauty & Wellness',
  'Other'
]

export const categoriesByBusinessType = {
  Cafe: [
    'Coffee & Beverages', 'Bakery & Cafe', 'Desserts & Ice Cream',
    'Fast Food Cafe', 'Multi-Cuisine Cafe'
  ],
  Retail: [
    'Clothing & Apparel', 'Electronics', 'Grocery & Supermarket',
    'Home & Furniture', 'Beauty & Personal Care'
  ],
  'Food & Beverage': [
    'Restaurant', 'Bakery', 'Catering', 'Food Truck', 'Juice & Snacks'
  ],
  Healthcare: [
    'Clinic', 'Pharmacy', 'Diagnostic Centre', 'Dental Care', 'Wellness Centre'
  ],
  Education: [
    'Coaching Centre', 'Training Institute', 'School',
    'Skill Development', 'Online Education'
  ],
  Technology: [
    'Software Development', 'IT Services', 'SaaS / Product',
    'Hardware & Networking', 'Cybersecurity'
  ],
  Manufacturing: [
    'Food Processing', 'Textile & Garments', 'Electronics Manufacturing',
    'Furniture Manufacturing', 'Packaging'
  ],
  'Professional Services': [
    'Consulting', 'Accounting & Finance', 'Legal Services',
    'Marketing & Advertising', 'Design Services'
  ],
  Hospitality: [
    'Hotel', 'Resort', 'Guest House', 'Event Venue', 'Travel Services'
  ],
  'Beauty & Wellness': [
    'Salon', 'Spa', 'Fitness Centre', 'Yoga Studio', 'Beauty Clinic'
  ],
  Other: ['Other Services', 'Startup', 'General Business']
}

const makeOptions = (requirements, facilities) => ({
  requirements: requirements.split('|'),
  facilities: facilities.split('|')
})

export const businessOptionsByCategory = {
  'Coffee & Beverages': makeOptions(
    'Coffee Machine|Espresso Machine|Grinder|Beverage Preparation Counter|Ingredient Storage|Billing Counter',
    'Customer Seating|Air Conditioning|Wi-Fi|Drinking Water|Restroom|Waste Disposal'
  ),
  'Bakery & Cafe': makeOptions(
    'Baking Oven|Dough Mixer|Preparation Table|Display Chiller|Ingredient Storage|Billing Counter',
    'Customer Seating|Air Conditioning|Hand Wash Area|Drinking Water|Restroom|Wi-Fi'
  ),
  'Desserts & Ice Cream': makeOptions(
    'Ice Cream Freezer|Display Freezer|Dessert Preparation Counter|Refrigerator|Topping Storage|Billing Counter',
    'Customer Seating|Air Conditioning|Hand Wash Area|Drinking Water|Restroom|Waste Disposal'
  ),
  'Fast Food Cafe': makeOptions(
    'Cooking Range|Fryer|Food Preparation Counter|Exhaust Hood|Refrigerator|Billing Counter',
    'Customer Seating|Hand Wash Area|Drinking Water|Restroom|Waste Disposal|Parking'
  ),
  'Multi-Cuisine Cafe': makeOptions(
    'Commercial Kitchen|Cooking Range|Food Preparation Area|Refrigeration|Dry Storage|Dishwashing Area',
    'Dining Area|Customer Seating|Hand Wash Area|Restroom|Air Conditioning|Parking'
  ),

  'Clothing & Apparel': makeOptions(
    'Clothing Display Racks|Saree Display Area|Trial Room|Billing Counter|Stock Storage|Alteration / Stitching Area',
    'Customer Seating|Full-Length Mirrors|Air Conditioning|Drinking Water|Restroom|Wi-Fi|Parking|CCTV Security'
  ),
  'Electronics': makeOptions(
    'Product Display Shelves|Demo Counter|Repair / Testing Desk|Secure Stock Room|Billing Counter|Product Storage',
    'Customer Waiting Area|Air Conditioning|CCTV Security|Wi-Fi|Power Backup|Parking'
  ),
  'Grocery & Supermarket': makeOptions(
    'Grocery Shelving|Refrigerated Storage|Freezer Section|Billing Counter|Stock Room|Weighing Scale',
    'Shopping Baskets|Customer Parking|Restroom|CCTV Security|Air Conditioning|Waste Collection'
  ),
  'Home & Furniture': makeOptions(
    'Furniture Display Zone|Sample Room Setup|Large Product Storage|Loading Area|Billing Counter|Product Assembly Area',
    'Customer Seating|Customer Parking|Air Conditioning|Restroom|Wi-Fi|CCTV Security'
  ),
  'Beauty & Personal Care': makeOptions(
    'Cosmetic Display Shelves|Product Storage|Tester Counter|Billing Counter|Inventory Area|Consultation Desk',
    'Customer Seating|Air Conditioning|Mirrors|Restroom|Wi-Fi|CCTV Security'
  ),

  'Restaurant': makeOptions(
    'Commercial Kitchen|Cooking Equipment|Food Preparation Area|Food Storage|Dishwashing Area|Billing Counter|Exhaust System',
    'Dining Area|Customer Seating|Hand Wash Area|Restroom|Drinking Water|Air Conditioning|Parking|Waste Disposal'
  ),
  'Bakery': makeOptions(
    'Commercial Baking Oven|Dough Mixer|Preparation Tables|Proofing Cabinet|Display Counter|Ingredient Storage',
    'Customer Waiting Area|Air Conditioning|Hand Wash Area|Drinking Water|Restroom|Waste Disposal'
  ),
  'Catering': makeOptions(
    'Bulk Cooking Kitchen|Large Storage Area|Food Packing Station|Refrigeration|Utensil Washing Area|Loading Area',
    'Staff Changing Area|Staff Restroom|Hand Wash Area|Vehicle Parking|Waste Disposal|Power Backup'
  ),
  'Food Truck': makeOptions(
    'Mobile Cooking Unit|Compact Refrigerator|Food Preparation Counter|Water Tank|Cooking Equipment|Billing / POS System',
    'Hand Wash Facility|Fire Extinguisher|Waste Storage|Generator / Power Backup|Customer Service Window|Water Supply'
  ),
  'Juice & Snacks': makeOptions(
    'Juice Extractor|Blender|Refrigerator|Snack Preparation Counter|Ingredient Storage|Billing Counter',
    'Customer Seating|Hand Wash Area|Drinking Water|Waste Disposal|Air Conditioning|Restroom'
  ),

  'Clinic': makeOptions(
    'Consultation Room|Examination Bed|Medical Equipment|Medicine Storage|Reception Desk|Patient Records System',
    'Patient Waiting Area|Restroom|Hand Wash Facility|Wheelchair Access|Drinking Water|First Aid|Power Backup'
  ),
  'Pharmacy': makeOptions(
    'Medicine Display Shelves|Medicine Storage|Refrigerated Medicine Cabinet|Billing Counter|Inventory System|Prescription Counter',
    'Customer Waiting Area|Air Conditioning|CCTV Security|Power Backup|Restroom|Wheelchair Access'
  ),
  'Diagnostic Centre': makeOptions(
    'Sample Collection Room|Diagnostic Equipment|Testing Laboratory|Sample Storage|Reporting Desk|Medical Waste Storage',
    'Patient Waiting Area|Restroom|Hand Wash Facility|Wheelchair Access|Power Backup|Drinking Water'
  ),
  'Dental Care': makeOptions(
    'Dental Treatment Chair|Dental X-Ray Equipment|Sterilization Unit|Dental Instrument Storage|Consultation Desk|Wash Basin',
    'Patient Waiting Area|Restroom|Hand Wash Facility|Wheelchair Access|Air Conditioning|Power Backup'
  ),
  'Wellness Centre': makeOptions(
    'Therapy Rooms|Consultation Area|Treatment Equipment|Product Storage|Changing Area|Reception Desk',
    'Relaxation Lounge|Restroom|Shower Facility|Drinking Water|Air Conditioning|Wheelchair Access'
  ),

  'Coaching Centre': makeOptions(
    'Classrooms|Teaching Board|Projector|Student Desks|Faculty Room|Study Material Storage',
    'Student Waiting Area|Restroom|Drinking Water|Wi-Fi|Library|Parking|Power Backup'
  ),
  'Training Institute': makeOptions(
    'Training Labs|Computer Systems|Projector|Practical Training Equipment|Faculty Room|Learning Material Storage',
    'Student Waiting Area|Restroom|Wi-Fi|Drinking Water|Parking|Power Backup|Cafeteria'
  ),
  'School': makeOptions(
    'Classrooms|Science Laboratory|Computer Lab|Library|Staff Room|Sports Equipment Storage',
    'Playground|Student Restrooms|Drinking Water|First Aid Room|CCTV Security|School Bus Parking|Accessible Ramps'
  ),
  'Skill Development': makeOptions(
    'Practical Training Lab|Workshop Area|Training Equipment|Computer Systems|Instructor Room|Assessment Area',
    'Student Waiting Area|Restroom|Wi-Fi|Drinking Water|Parking|First Aid|Power Backup'
  ),
  'Online Education': makeOptions(
    'Recording Studio|Computer Systems|Audio Equipment|Video Editing Workstation|Content Storage|Streaming Setup',
    'High-Speed Internet|Soundproof Room|Air Conditioning|Power Backup|Staff Workspace|Restroom'
  ),

  'Software Development': makeOptions(
    'Developer Workstations|Development Lab|Testing Environment|Server Setup|Meeting Room|Code Repository Setup',
    'High-Speed Internet|Power Backup|Air Conditioning|Employee Seating|Restroom|Security System|Break Room'
  ),
  'IT Services': makeOptions(
    'Technical Support Desk|Workstations|Server Rack|Networking Equipment|Testing Lab|Equipment Storage',
    'High-Speed Internet|Power Backup|Meeting Room|Air Conditioning|CCTV Security|Staff Restroom'
  ),
  'SaaS / Product': makeOptions(
    'Product Development Workstations|Testing Lab|Server Infrastructure|UX Design Workspace|Meeting Room|Demo Area',
    'High-Speed Internet|Power Backup|Air Conditioning|Collaboration Space|Restroom|Security System'
  ),
  'Hardware & Networking': makeOptions(
    'Hardware Testing Bench|Networking Lab|Repair Workbench|Tool Storage|Equipment Display|Inventory Storage',
    'Power Backup|Ventilation|CCTV Security|Customer Waiting Area|Restroom|Fire Safety'
  ),
  'Cybersecurity': makeOptions(
    'Security Operations Workstations|Secure Server Room|Network Monitoring Setup|Testing Lab|Access Control System|Data Backup Storage',
    'Restricted Access|CCTV Security|Power Backup|Cooling System|High-Speed Internet|Fire Safety'
  ),

  'Food Processing': makeOptions(
    'Raw Material Storage|Processing Machinery|Preparation Area|Packaging Machine|Quality Testing Lab|Finished Goods Storage',
    'Industrial Ventilation|Worker Changing Room|Hand Wash Station|Waste Treatment|Fire Safety|Loading Area'
  ),
  'Textile & Garments': makeOptions(
    'Cutting Tables|Sewing Machines|Fabric Storage|Ironing Station|Quality Inspection Area|Finished Garment Storage',
    'Worker Rest Area|Changing Room|Restroom|Ventilation|Fire Safety|Loading Area|Power Backup'
  ),
  'Electronics Manufacturing': makeOptions(
    'Assembly Line|Soldering Station|Component Storage|Testing Equipment|Quality Control Lab|Finished Goods Storage',
    'ESD Protection|Ventilation|Fire Safety|Worker Restroom|Power Backup|Loading Area'
  ),
  'Furniture Manufacturing': makeOptions(
    'Wood Cutting Machine|Carpentry Workbench|Assembly Area|Polishing Station|Raw Material Storage|Finished Furniture Storage',
    'Dust Extraction|Worker Safety Equipment|Fire Safety|Restroom|Loading Area|Ventilation'
  ),
  'Packaging': makeOptions(
    'Packaging Machinery|Material Storage|Printing Station|Sealing Equipment|Quality Inspection Area|Finished Goods Storage',
    'Loading Area|Fire Safety|Worker Restroom|Waste Collection|Power Backup|Ventilation'
  ),

  'Consulting': makeOptions(
    'Consultation Rooms|Workstations|Meeting Room|Presentation Setup|Document Storage|Reception Desk',
    'Client Waiting Area|Wi-Fi|Air Conditioning|Restroom|Drinking Water|Parking|Video Conference Setup'
  ),
  'Accounting & Finance': makeOptions(
    'Accountant Workstations|Secure Document Storage|Accounting Software Setup|Client Meeting Room|Printer / Scanner|Reception Desk',
    'CCTV Security|Access Control|Power Backup|Wi-Fi|Client Waiting Area|Restroom'
  ),
  'Legal Services': makeOptions(
    'Lawyer Offices|Client Consultation Room|Conference Room|Legal Library|Secure Case File Storage|Reception Desk',
    'Client Waiting Area|Privacy / Soundproofing|CCTV Security|Wi-Fi|Restroom|Parking'
  ),
  'Marketing & Advertising': makeOptions(
    'Creative Workstations|Content Studio|Photography Setup|Editing Systems|Meeting Room|Presentation Area',
    'High-Speed Internet|Wi-Fi|Power Backup|Collaboration Space|Restroom|Client Waiting Area'
  ),
  'Design Services': makeOptions(
    'Design Workstations|Graphics Systems|Drawing / Drafting Area|Material Sample Library|Review Room|Printing Setup',
    'High-Speed Internet|Color-Accurate Lighting|Power Backup|Meeting Room|Restroom|Client Waiting Area'
  ),

  'Hotel': makeOptions(
    'Guest Rooms|Reception Desk|Housekeeping Store|Laundry Area|Kitchen / Pantry|Linen Storage',
    'Guest Restrooms|Elevator|Wi-Fi|Parking|Security System|Fire Safety|Dining Facility'
  ),
  'Resort': makeOptions(
    'Guest Accommodation|Restaurant Kitchen|Housekeeping Area|Activity Equipment Storage|Reception|Maintenance Room',
    'Swimming Pool|Landscaped Area|Guest Parking|Wi-Fi|Restroom|First Aid|Security System'
  ),
  'Guest House': makeOptions(
    'Guest Rooms|Reception Desk|Housekeeping Storage|Linen Storage|Pantry|Maintenance Area',
    'Guest Restroom|Drinking Water|Wi-Fi|Parking|CCTV Security|Fire Safety'
  ),
  'Event Venue': makeOptions(
    'Main Event Hall|Stage|Sound System|Lighting Rig|Catering Preparation Area|Equipment Storage',
    'Guest Seating|Restrooms|Parking|Wheelchair Access|Emergency Exits|Power Backup|Green Room'
  ),
  'Travel Services': makeOptions(
    'Booking Desk|Travel Consultant Workstations|Customer Consultation Area|Document Storage|Computer Systems|Printer / Scanner',
    'Customer Waiting Area|Wi-Fi|Restroom|Drinking Water|Parking|Power Backup'
  ),

  'Salon': makeOptions(
    'Styling Stations|Salon Chairs|Hair Washing Station|Mirror Stations|Product Storage|Billing Counter',
    'Customer Waiting Area|Air Conditioning|Restroom|Drinking Water|Changing Area|Wi-Fi'
  ),
  'Spa': makeOptions(
    'Therapy Rooms|Massage Beds|Treatment Equipment|Linen Storage|Shower Area|Reception Desk',
    'Relaxation Lounge|Changing Room|Restroom|Shower Facility|Soft Lighting|Air Conditioning'
  ),
  'Fitness Centre': makeOptions(
    'Cardio Equipment|Strength Training Equipment|Free Weights Area|Locker Room|Trainer Desk|Equipment Storage',
    'Changing Rooms|Showers|Restrooms|Drinking Water|Ventilation|First Aid|Parking'
  ),
  'Yoga Studio': makeOptions(
    'Yoga Practice Hall|Yoga Mats Storage|Props Storage|Instructor Area|Sound System|Reception Desk',
    'Changing Room|Restroom|Drinking Water|Ventilation|Meditation Space|Parking'
  ),
  'Beauty Clinic': makeOptions(
    'Treatment Rooms|Skin Analysis Equipment|Treatment Beds|Sterilization Unit|Product Storage|Consultation Desk',
    'Patient Waiting Area|Changing Room|Restroom|Hand Wash Area|Air Conditioning|Privacy Area|First Aid'
  ),

  'Other Services': makeOptions(
    'Service Work Area|Equipment Storage|Reception Desk|Workstations|Billing Counter|Utility Area',
    'Customer Waiting Area|Restroom|Wi-Fi|Drinking Water|Parking|Security System'
  ),
  'Startup': makeOptions(
    'Team Workstations|Meeting Room|Product Development Area|Presentation Setup|Storage Area|Reception Desk',
    'High-Speed Internet|Power Backup|Collaboration Space|Break Room|Restroom|Security System'
  ),
  'General Business': makeOptions(
    'Office Space|Workstations|Reception Desk|Storage Area|Billing Counter|Meeting Area',
    'Customer Waiting Area|Restroom|Wi-Fi|Drinking Water|Parking|Power Backup|Security System'
  )
}
