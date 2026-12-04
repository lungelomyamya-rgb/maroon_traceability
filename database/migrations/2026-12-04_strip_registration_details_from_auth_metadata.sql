-- Cleanup: remove register form details from Supabase Auth user_metadata
-- (auth.users.raw_user_meta_data). Signup copied every form field there until
-- 2026-12-04; Supabase puts user_metadata into every login token.
-- The details are already saved in public.users (columns and additional_data).
-- name and role stay: login and the handle_new_user trigger read them.
-- Keys Supabase manages itself (e.g. email_verified, sub) are not touched.
-- Safe to run more than once.

update auth.users
set raw_user_meta_data = raw_user_meta_data - array[
    'phone', 'address', 'city', 'province', 'postalCode', 'postal_code', 'country',
  'companyName', 'registrationNumber', 'taxNumber', 'vatNumber', 'contactPerson',
  'numberOfMembers', 'numberOfEmployees', 'annualRevenue', 'businessType',
  'farmSize', 'livestockType', 'userType', 'registrationType', 'pricingTier', 'plan'
]
where raw_user_meta_data ?| array[
    'phone', 'address', 'city', 'province', 'postalCode', 'postal_code', 'country',
  'companyName', 'registrationNumber', 'taxNumber', 'vatNumber', 'contactPerson',
  'numberOfMembers', 'numberOfEmployees', 'annualRevenue', 'businessType',
  'farmSize', 'livestockType', 'userType', 'registrationType', 'pricingTier', 'plan'
]