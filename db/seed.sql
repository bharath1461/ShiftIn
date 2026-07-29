-- ============================================================
-- ShiftIn — Fresh Demo Seed Data
-- Run AFTER schema.sql in Supabase SQL Editor
-- This file CLEARS all existing data first, then re-seeds.
-- ============================================================

-- ===================== SCHEMA MIGRATION (safe - adds missing columns) =====================
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS auth_uid text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS college text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS course text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS semester text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS skills text[] DEFAULT '{}';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS preferred_location text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS availability text[] DEFAULT '{}';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_type text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_location text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS contact_person text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_result jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- ===================== CLEAR EXISTING DATA =====================
-- Order respects FK constraints: child tables first
DELETE FROM public.applications;
DELETE FROM public.verifications;
DELETE FROM public.jobs;
DELETE FROM public.profiles;

-- ===================== EMPLOYERS =====================
INSERT INTO public.profiles (
  id, auth_uid, role, full_name, email,
  company_name, business_type, company_location, contact_person,
  verification_status
) VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    'demo_employer_1',
    'employer', 'Suresh Gowda', 'suresh@coffeeday.mysuru',
    'Café Coffee Day — Mysuru', 'Cafe & Restaurant', 'Sayyaji Rao Road, Mysuru', 'Suresh Gowda',
    'verified'
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    'demo_employer_2',
    'employer', 'Kavitha Raju', 'kavitha@dominosmysuru.in',
    'Domino''s Pizza Mysuru', 'Food & Restaurant', 'Vijayanagar, Mysuru', 'Kavitha Raju',
    'verified'
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'demo_employer_3',
    'employer', 'Manjunath S', 'manju@bigbazaar.mysuru',
    'Big Bazaar Mysuru', 'Retail & Supermarket', 'Nazarbad, Mysuru', 'Manjunath S',
    'verified'
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    'demo_employer_4',
    'employer', 'Rekha Prasad', 'rekha@royalorchidmysore.com',
    'Royal Orchid Metropole', 'Hotel & Hospitality', 'Jhansi Lakshmibai Road, Mysuru', 'Rekha Prasad',
    'verified'
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    'demo_employer_5',
    'employer', 'Vinod Kumar', 'vinod@indirafoodcourt.in',
    'Indira Food Court', 'Restaurant & Canteen', 'Gokulam, Mysuru', 'Vinod Kumar',
    'verified'
  ),
  (
    '00000000-0000-0000-0000-000000000006',
    'demo_employer_6',
    'employer', 'Anitha Srinivas', 'anitha@brewnbeansmysuru.com',
    'Brew & Beans Cafe', 'Cafe & Bakery', 'Saraswathipuram, Mysuru', 'Anitha Srinivas',
    'verified'
  ),
  (
    '00000000-0000-0000-0000-000000000007',
    'demo_employer_7',
    'employer', 'Ravi Shankar', 'ravi@krishnasweets.mysuru',
    'Krishna Sweets & Snacks', 'Food & Retail', 'Devaraja Market, Mysuru', 'Ravi Shankar',
    'verified'
  );

-- ===================== DEMO STUDENTS =====================
INSERT INTO public.profiles (
  id, auth_uid, role, full_name, email, phone,
  college, course, semester,
  skills, preferred_location, availability,
  verification_status
) VALUES
  (
    '00000000-0000-0000-0000-000000000011',
    'demo_student_1',
    'student', 'Rahul Nayak', 'rahul.nayak@nie.ac.in', '+91 98440 11001',
    'NIE Mysuru', 'B.E. Mechanical Engineering', 'Sem 5',
    ARRAY['Customer Service', 'Kannada', 'English', 'Hindi', 'Basic Computer'],
    'Mysuru',
    ARRAY['Weekday Evenings', 'Weekends'],
    'verified'
  ),
  (
    '00000000-0000-0000-0000-000000000012',
    'demo_student_2',
    'student', 'Pooja Hegde', 'pooja.hegde@sjce.ac.in', '+91 98440 22002',
    'SJCE Mysuru', 'B.E. Computer Science', 'Sem 3',
    ARRAY['Communication', 'Kannada', 'English', 'MS Office', 'Cashier Experience'],
    'Mysuru',
    ARRAY['Weekday Mornings', 'Weekends'],
    'pending'
  ),
  (
    '00000000-0000-0000-0000-000000000013',
    'demo_student_3',
    'student', 'Kiran Belur', 'kiran.belur@uom.ac.in', '+91 98440 33003',
    'University of Mysore', 'B.Com', 'Sem 4',
    ARRAY['Accounting', 'Billing', 'Kannada', 'English', 'Tally'],
    'Mysuru',
    ARRAY['Weekday Evenings', 'Weekends', 'Flexible'],
    'verified'
  );

-- ===================== JOBS =====================
INSERT INTO public.jobs (
  employer_id, title, category, description, requirements,
  pay_amount, pay_unit, shift_type, location, openings, status, is_verified
) VALUES

(
  '00000000-0000-0000-0000-000000000001',
  'Counter Staff & Barista',
  'Hospitality',
  'We are looking for energetic students to join our Cafe Coffee Day outlet on Sayyaji Rao Road. You will serve customers, prepare beverages, and keep the cafe clean and welcoming.

Responsibilities:
- Take orders and serve coffee, snacks, and meals at the counter
- Prepare cold and hot beverages following CCD standards
- Maintain cleanliness of counter, tables, and equipment
- Handle billing and cash/UPI transactions
- Assist in restocking display items and daily inventory count',
  'Valid college student ID required.
Good communication in Kannada and basic English.
Friendly attitude and willingness to learn.
Available for at least 3 shifts per week.
No prior experience needed - full training provided.',
  80.00, 'hr', 'Evening Shift', 'Sayyaji Rao Road, Mysuru', 4, 'active', true
),

(
  '00000000-0000-0000-0000-000000000001',
  'Weekend Cafe Helper',
  'Hospitality',
  'Looking for weekend helpers for our busy Saturday and Sunday morning rush hours. Great pocket money opportunity for students staying in Mysuru.

Responsibilities:
- Assist baristas in preparing and serving drinks
- Clear and reset tables quickly for incoming customers
- Handle takeaway packaging and delivery handover
- Manage queue and ensure smooth customer flow
- Support cashier during peak hours',
  'Student ID from any Mysuru college.
Available both Saturday and Sunday mornings (7 AM to 1 PM).
Physically active and able to stand for extended periods.
Basic Kannada communication required.',
  700.00, 'shift', 'Morning Shift', 'Sayyaji Rao Road, Mysuru', 3, 'active', true
),

(
  '00000000-0000-0000-0000-000000000002',
  'Pizza Delivery Executive',
  'General Labor',
  'Join the Dominos Vijayanagar team as a part-time delivery executive. Earn per delivery plus base pay. Flexible shifts designed around your college schedule.

Responsibilities:
- Pick up and deliver pizza orders to customers on time
- Maintain hot bag and delivery equipment in good condition
- Collect cash/UPI payments and return change accurately
- Follow delivery routes efficiently using Google Maps
- Report any delivery issues to the store manager promptly',
  'Must own a two-wheeler with valid driving license.
Smartphone with internet access required.
Good knowledge of Mysuru roads (Vijayanagar, Kuvempunagar, Gokulam areas).
Available for evening delivery shifts (5 PM to 10 PM).
Any college student is eligible.',
  550.00, 'shift', 'Evening Shift', 'Vijayanagar, Mysuru', 5, 'active', true
),

(
  '00000000-0000-0000-0000-000000000002',
  'In-Store Team Member',
  'Hospitality',
  'Help run the Dominos Vijayanagar dine-in and takeaway operations. Perfect for students who want flexible evening and weekend shifts.

Responsibilities:
- Assist with topping prep and pizza assembly during rush hours
- Pack orders for delivery and takeaway correctly
- Keep kitchen and dining area clean and sanitized
- Greet walk-in customers and take dine-in orders
- Handle POS billing for takeaway customers',
  'Student ID required.
Kannada and basic English communication.
Comfortable working in a fast-paced kitchen environment.
Available for at least 4 shifts per week (evenings or weekends).
Food handling training will be provided.',
  450.00, 'shift', 'Evening Shift', 'Vijayanagar, Mysuru', 3, 'active', true
),

(
  '00000000-0000-0000-0000-000000000003',
  'Sales Floor Assistant',
  'Retail',
  'Big Bazaar Mysuru is hiring part-time floor assistants for weekends and weekday evening shifts. Help customers find products and keep shelves stocked and organised.

Responsibilities:
- Guide customers to product sections and answer queries
- Restock shelves and arrange products neatly
- Assist customers at the trial room and customer service desk
- Maintain floor tidiness and report damaged stock
- Support during festive sales events',
  'Student ID from any Mysuru college.
Good communication in Kannada; Hindi/English is a plus.
Smart and presentable appearance.
Comfortable standing and walking for full shift duration.
Weekend availability is mandatory.',
  90.00, 'hr', 'Morning Shift', 'Nazarbad, Mysuru', 6, 'active', true
),

(
  '00000000-0000-0000-0000-000000000003',
  'Part-time Cashier',
  'Retail',
  'We need reliable and honest students to manage billing counters during busy weekend and evening hours. Commerce students preferred.

Responsibilities:
- Scan items and process bills accurately on POS system
- Handle cash, UPI, debit/credit card transactions
- Issue receipts and manage the cash drawer
- Resolve billing discrepancies politely and quickly
- Assist customers with exchange and return process',
  'B.Com, BBA, or any commerce background preferred.
Basic computer and arithmetic skills mandatory.
Honesty and attention to detail are essential.
Must be available on weekends (both Saturday and Sunday).
Previous billing or cashier experience is an advantage.',
  85.00, 'hr', 'Evening Shift', 'Nazarbad, Mysuru', 2, 'active', true
),

(
  '00000000-0000-0000-0000-000000000004',
  'Front Desk & Concierge Assistant',
  'Hospitality',
  'Royal Orchid Metropole, one of Mysurus heritage hotels, is looking for presentable and polite student assistants for the front desk during peak tourist season.

Responsibilities:
- Welcome guests and assist with check-in formalities
- Answer phone calls and direct them to relevant departments
- Provide local tourist information about Mysuru Palace, Brindavan Gardens, etc.
- Handle guest requests and coordinate with housekeeping
- Assist with luggage and room key management',
  'Neat and professional appearance mandatory.
Fluent in Kannada and English; Hindi is a strong plus.
Studying Hotel Management, Tourism, or any stream.
Available for morning or evening shifts.
Good interpersonal and communication skills.',
  100.00, 'hr', 'Morning Shift', 'Jhansi Lakshmibai Road, Mysuru', 2, 'active', true
),

(
  '00000000-0000-0000-0000-000000000004',
  'Banquet & Events Helper',
  'Hospitality',
  'Earn great pay helping set up and manage events, weddings, and corporate dinners at Royal Orchid Metropole. Event-based shifts with flexible scheduling.

Responsibilities:
- Assist in hall setup including table arrangement, linen, and floral decor
- Serve food and beverages during banquet service
- Coordinate with kitchen for timely food service
- Maintain cleanliness of banquet area during and after events
- Assist guests with seating and special requirements',
  'Any college student welcome.
Presentable appearance - formal attire provided by the hotel.
Comfortable working late evening shifts during events.
Good teamwork and ability to follow instructions quickly.
Event-based pay - typically Rs 600 to Rs 900 per event shift.',
  750.00, 'shift', 'Evening Shift', 'Jhansi Lakshmibai Road, Mysuru', 4, 'active', true
),

(
  '00000000-0000-0000-0000-000000000005',
  'Restaurant Waiter / Server',
  'Hospitality',
  'Indira Food Court in Gokulam is a popular lunch spot for families and college students. We need friendly waiters who can handle a busy lunch and dinner service.

Responsibilities:
- Take food and drink orders accurately from customers
- Serve meals promptly and maintain table hygiene
- Refill water, clear plates, and reset tables between customers
- Handle basic UPI/cash bill collection
- Communicate daily specials and recommend menu items',
  'Student ID from any Mysuru institution.
Fluent in Kannada; basic English helpful.
Punctual and physically active.
Lunch shift (11 AM to 3 PM) or dinner shift (6 PM to 10 PM) available.
Prior restaurant experience is a bonus, not mandatory.',
  400.00, 'shift', 'Flexible', 'Gokulam 3rd Stage, Mysuru', 4, 'active', true
),

(
  '00000000-0000-0000-0000-000000000006',
  'Cafe Steward & Order Taker',
  'Hospitality',
  'Brew and Beans is a cozy student-favourite cafe in Saraswathipuram. We are expanding and need enthusiastic part-timers who love coffee and good conversation.

Responsibilities:
- Greet customers and take food and drink orders at counter and tables
- Serve orders quickly and maintain a warm, welcoming cafe atmosphere
- Prepare simple cold beverages, sandwiches, and desserts
- Maintain cleanliness and restock supplies during shift
- Handle phone and social media queries for reservations',
  'Friendly personality and good communication in Kannada and English.
Interest in cafe culture, food, and beverages.
Available on weekday evenings or weekends.
Social media savvy is a bonus.
Student ID from any Mysuru college required.',
  75.00, 'hr', 'Evening Shift', 'Saraswathipuram, Mysuru', 3, 'active', true
),

(
  '00000000-0000-0000-0000-000000000007',
  'Sweet Shop Counter Assistant',
  'Retail',
  'Krishna Sweets at Devaraja Market is a Mysuru institution. We need honest and presentable counter assistants for our peak hours - mornings and festival seasons.

Responsibilities:
- Pack and weigh sweets and snacks for customers
- Handle billing on the counter (cash and UPI)
- Maintain display counters - clean, well-stocked, and attractive
- Assist with stock entry and daily closing tally
- Support during large festival orders for Dasara and Diwali season',
  'Local Mysuru student preferred.
Basic arithmetic and billing skills required.
Trustworthy and honest - this is a cash handling role.
Kannada fluency required; Hindi is helpful.
Flexible timings - morning or afternoon shifts available.',
  70.00, 'hr', 'Morning Shift', 'Devaraja Market, Mysuru', 3, 'active', true
);

-- ===================== DEMO APPLICATIONS =====================

INSERT INTO public.applications (job_id, student_id, cover_letter, availability_note, status)
SELECT j.id, '00000000-0000-0000-0000-000000000011',
  'I am a 3rd year NIE student and I am available every evening after 5 PM and all day on weekends. I have good communication skills in Kannada and English and I enjoy working with people. I am a regular customer at CCD and would love to represent the brand.',
  'I can start immediately',
  'shortlisted'
FROM public.jobs j
WHERE j.employer_id = '00000000-0000-0000-0000-000000000001'
  AND j.title = 'Counter Staff & Barista'
LIMIT 1;

INSERT INTO public.applications (job_id, student_id, cover_letter, availability_note, status)
SELECT j.id, '00000000-0000-0000-0000-000000000011',
  'I own a bike with a valid license and know Vijayanagar and surrounding areas very well. I am looking for evening delivery shifts that fit around my college schedule. I am reliable and punctual.',
  'I can start immediately',
  'pending'
FROM public.jobs j
WHERE j.employer_id = '00000000-0000-0000-0000-000000000002'
  AND j.title = 'Pizza Delivery Executive'
LIMIT 1;

INSERT INTO public.applications (job_id, student_id, cover_letter, availability_note, status)
SELECT j.id, '00000000-0000-0000-0000-000000000012',
  'I am a 2nd year SJCE student and I am free every weekend. I have strong communication skills and I enjoy helping people. I have done a small retail volunteer role at my college fest and would love this opportunity.',
  'I have a 2-week notice period',
  'pending'
FROM public.jobs j
WHERE j.employer_id = '00000000-0000-0000-0000-000000000003'
  AND j.title = 'Sales Floor Assistant'
LIMIT 1;

INSERT INTO public.applications (job_id, student_id, cover_letter, availability_note, status)
SELECT j.id, '00000000-0000-0000-0000-000000000012',
  'I love Brew and Beans and visit almost every weekend! I manage our college club Instagram page and I am very comfortable with customer interactions. Would love to work here part-time.',
  'I can start immediately',
  'shortlisted'
FROM public.jobs j
WHERE j.employer_id = '00000000-0000-0000-0000-000000000006'
  AND j.title = 'Cafe Steward & Order Taker'
LIMIT 1;

INSERT INTO public.applications (job_id, student_id, cover_letter, availability_note, status)
SELECT j.id, '00000000-0000-0000-0000-000000000013',
  'I am a B.Com student and have studied accounting and Tally. I am very comfortable with cash handling and billing systems. I am available on all weekends and some weekday evenings. I live near Nazarbad so Big Bazaar is very convenient for me.',
  'I can start immediately',
  'hired'
FROM public.jobs j
WHERE j.employer_id = '00000000-0000-0000-0000-000000000003'
  AND j.title = 'Part-time Cashier'
LIMIT 1;

INSERT INTO public.applications (job_id, student_id, cover_letter, availability_note, status)
SELECT j.id, '00000000-0000-0000-0000-000000000013',
  'I am from Mysuru and I know Devaraja Market very well. As a B.Com student I am comfortable with billing and cash management. I am honest, hardworking, and looking for morning shifts that do not conflict with my afternoon lectures.',
  'I can start immediately',
  'pending'
FROM public.jobs j
WHERE j.employer_id = '00000000-0000-0000-0000-000000000007'
  AND j.title = 'Sweet Shop Counter Assistant'
LIMIT 1;


