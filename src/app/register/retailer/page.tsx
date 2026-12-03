// src/app/register/retailer/page.tsx
'use client';

import { AlertCircle, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { RegistrationSuccessPanel } from '@/components/registration/RegistrationSuccessPanel';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DocumentUpload, type DocumentType } from '@/components/ui/document-upload';
import { useStepForm } from '@/hooks/useStepForm';
import { getRoleDashboardPath, clearLegacyRegistrationLeads } from '@/lib/registrationLeads';
import { retailerStep1Schema } from '@/lib/validation/registerSchemas';
import {
  RegistrationValidation,
  getFieldClassName,
  getCheckboxClassName,
} from '@/lib/validation/registrationValidation';
import { useUser } from '@/src/contexts/userContext';
import type { UserRole } from '@/types/types';

// Only step 1 is checked on blur and Next Step 2 (documents) is optional , and step 3
// (password and terms) is checked on submit.
const retailerStepSchemas = { 1: retailerStep1Schema };

export default function RetailerRegistrationPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const { formData, fieldErrors, setFieldErrors, handleChange, handleBlur, validateStep } =
    useStepForm({
      initialValues: {
        companyName: '',
        registrationNumber: '',
        taxNumber: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        province: '',
        postalCode: '',
        role: '',
        password: '',
        confirmPassword: '',
        agreeToTerms: false,
      },
      stepSchemas: retailerStepSchemas,
      step,
    });

  const requiredDocuments: { value: DocumentType; label: string }[] = [
    { value: 'registration', label: 'Company Registration (CIPC)' },
    { value: 'address', label: 'Proof of Business Address' },
    { value: 'tax', label: 'Tax Clearance Certificate' },
    { value: 'id', label: 'Director\'s ID' },
  ];

  const { register, loading } = useUser();
  const [error, setError] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [dashboardPath, setDashboardPath] = useState('/retailer');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Enter in a field on step 1 and 2 submits the form; treat it like the Next button
    if (step < 3) {
      if (validateStep()) {
        setStep(step + 1);
      }
      return;
    }

    // Clear previous errors
    setError(null);
    setFieldErrors({});

    // Validate final step (password and terms)
    const errors: Record<string, string> = {};

    const passwordError = RegistrationValidation.validatePassword(formData.password);
    if (passwordError) {
      errors.password = passwordError;
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeToTerms) {
      errors.agreeToTerms = 'You must agree to the terms and conditions';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    // Prepare registration data
    const registrationData = {
      email: formData.email,
      password: formData.password,
      name: formData.contactPerson,
      role: formData.role as UserRole,
      additionalData: {
        userType: 'retailer',
        companyName: formData.companyName,
        registrationNumber: formData.registrationNumber,
        taxNumber: formData.taxNumber,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        postalCode: formData.postalCode,
        registrationType: 'retailer',
        pricingTier: 'professional_smme',
        plan: 'professional',
      },
    };

    const success = await register(registrationData);
    if (success) {
      const path = getRoleDashboardPath(formData.role);
      clearLegacyRegistrationLeads();
      setDashboardPath(path);
      setIsRegistered(true);
    } else {
      setError('Registration failed. Please try again.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Retailer Registration</h1>
          <p className="mt-2 text-muted-foreground">
            Complete your registration to start certifying products
          </p>
        </div>

        <Card className="p-6">
          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {isRegistered ? (
            <RegistrationSuccessPanel
              tierLabel="Retailer (Professional)"
              email={formData.email}
              dashboardPath={dashboardPath}
              onContinue={() => router.push(dashboardPath)}
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold">Business Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="companyName">
                        Company Name *
                      </label>
                      <input
                        id="companyName"
                        name="companyName"
                        type="text"
                        required
                        value={formData.companyName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.companyName)}
                      />
                      {fieldErrors.companyName && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.companyName}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="registrationNumber">
                        Registration Number *
                      </label>
                      <input
                        id="registrationNumber"
                        name="registrationNumber"
                        maxLength={14}
                        inputMode="numeric"
                        type="text"
                        required
                        value={formData.registrationNumber}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.registrationNumber)}
                      />
                      {fieldErrors.registrationNumber && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldErrors.registrationNumber}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="taxNumber">
                        Tax Number *
                      </label>
                      <input
                        id="taxNumber"
                        name="taxNumber"
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        value={formData.taxNumber}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.taxNumber)}
                      />
                      {fieldErrors.taxNumber && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.taxNumber}</p>
                      )}
                      <div>
                        <div className="space-y-2">
                          <label className="block text-sm font-medium" htmlFor="contactPerson">
                            Contact Person *
                          </label>
                          <input
                            id="contactPerson"
                            name="contactPerson"
                            type="text"
                            required
                            value={formData.contactPerson}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={getFieldClassName(!!fieldErrors.contactPerson)}
                          />
                          {fieldErrors.contactPerson && (
                            <p className="mt-1 text-sm text-red-600">{fieldErrors.contactPerson}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="email">
                        Business Email *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.email)}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="phone">
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        maxLength={10}
                        inputMode="numeric"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.phone)}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.phone}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="role">
                        Select Role *
                      </label>
                      <select
                        id="role"
                        name="role"
                        required
                        value={formData.role}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.role)}
                      >
                        <option value="">Select your role</option>
                        <option value="farmer">Farmer</option>
                        <option value="inspector">Inspector</option>
                        <option value="logistics">Logistics Provider</option>
                        <option value="packaging">Packaging Provider</option>
                        <option value="retailer">Retailer</option>
                        <option value="public">Public User</option>
                      </select>
                      {fieldErrors.role && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.role}</p>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="block text-sm font-medium" htmlFor="address">
                        Business Address *
                      </label>
                      <textarea
                        id="address"
                        name="address"
                        rows={2}
                        required
                        value={formData.address}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.address)}
                      />
                      {fieldErrors.address && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.address}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="city">
                        City *
                      </label>
                      <input
                        id="city"
                        name="city"
                        type="text"
                        required
                        value={formData.city}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.city)}
                      />
                      {fieldErrors.city && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.city}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="province">
                        Province *
                      </label>
                      <select
                        id="province"
                        name="province"
                        required
                        value={formData.province}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.province)}
                      >
                        <option value="">Select Province</option>
                        <option value="eastern-cape">Eastern Cape</option>
                        <option value="free-state">Free State</option>
                        <option value="gauteng">Gauteng</option>
                        <option value="kwazulu-natal">KwaZulu-Natal</option>
                        <option value="limpopo">Limpopo</option>
                        <option value="mpumalanga">Mpumalanga</option>
                        <option value="northern-cape">Northern Cape</option>
                        <option value="north-west">North West</option>
                        <option value="western-cape">Western Cape</option>
                      </select>
                      {fieldErrors.province && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.province}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="postalCode">
                        Postal Code *
                      </label>
                      <input
                        id="postalCode"
                        name="postalCode"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={formData.postalCode}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.postalCode)}
                      />
                      {fieldErrors.postalCode && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.postalCode}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button
                      type="button"
                      onClick={() => {
                        if (validateStep()) {
                          setStep(2);
                        }
                      }}
                    >
                      Next: Business Documents
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold mb-2">Required Documents (optional)</h2>
                    <p className="text-sm text-muted-foreground">
                      Uploading documents is not required during the demo. Files you add here are
                      not sent or saved, so you can continue without them.
                    </p>
                  </div>

                  <DocumentUpload
                    acceptedTypes={requiredDocuments.map((doc) => doc.value)}
                    // Documents are not sent anywhere yet; registration ignores them
                    onUpload={() => undefined}
                  />

                  <div className="flex justify-between pt-4">
                    <Button type="button" variant="outline" onClick={() => setStep(1)}>
                      Back
                    </Button>
                    <Button type="button" onClick={() => setStep(3)}>
                      Next: Account Security
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold mb-4 flex items-center">
                    <Lock className="mr-2 h-5 w-5 text-blue-600" />
                    Account Security
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="password">
                        Password *
                      </label>
                      <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.password)}
                      />
                      {fieldErrors.password && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>
                      )}
                      <div className="mt-2 text-xs text-gray-500">
                        <p>Password must contain:</p>
                        <ul className="mt-1 space-y-1">
                          <li
                            className={
                              formData.password.length >= 8 ? 'text-green-600' : 'text-gray-400'
                            }
                          >
                            ✓ At least 8 characters
                          </li>
                          <li
                            className={
                              /(?=.*[a-z])/.test(formData.password)
                                ? 'text-green-600'
                                : 'text-gray-400'
                            }
                          >
                            ✓ One lowercase letter
                          </li>
                          <li
                            className={
                              /(?=.*[A-Z])/.test(formData.password)
                                ? 'text-green-600'
                                : 'text-gray-400'
                            }
                          >
                            ✓ One uppercase letter
                          </li>
                          <li
                            className={
                              /(?=.*\d)/.test(formData.password)
                                ? 'text-green-600'
                                : 'text-gray-400'
                            }
                          >
                            ✓ One number
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium" htmlFor="confirmPassword">
                        Confirm Password *
                      </label>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getFieldClassName(!!fieldErrors.confirmPassword)}
                      />
                      {fieldErrors.confirmPassword && (
                        <p className="mt-1 text-sm text-red-600">{fieldErrors.confirmPassword}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="agreeToTerms"
                        required
                        checked={formData.agreeToTerms}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getCheckboxClassName(!!fieldErrors.agreeToTerms)}
                      />
                      <span className="text-sm text-gray-700">
                        I agree to the Terms of Service and Privacy Policy *
                      </span>
                    </label>
                    {fieldErrors.agreeToTerms && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.agreeToTerms}</p>
                    )}
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button type="button" variant="outline" onClick={() => setStep(2)}>
                      Back
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Creating Account...
                        </>
                      ) : (
                        'Create Account'
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
