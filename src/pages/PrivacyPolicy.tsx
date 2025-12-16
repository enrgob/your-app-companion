import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 bg-background/95 backdrop-blur-md border-b border-border p-4 z-10">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="text-muted-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Privacy Policy</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <section>
          <p className="text-muted-foreground mb-4">
            <strong>Effective Date:</strong> December 16, 2024
          </p>
          <p className="text-muted-foreground">
            EnrFit AI ("we", "us", "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application and services ("Service"). This policy is compliant with the Information Technology Act, 2000, the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and the Digital Personal Data Protection Act, 2023 of India, as well as GDPR for users in the European Union.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">1. Information We Collect</h2>
          
          <h3 className="font-medium text-foreground mt-4 mb-2">1.1 Personal Information</h3>
          <p className="text-muted-foreground mb-2">When you register and use our Service, we collect:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Name and email address</li>
            <li>Date of birth and gender</li>
            <li>Phone number (if provided)</li>
          </ul>

          <h3 className="font-medium text-foreground mt-4 mb-2">1.2 Health and Fitness Data</h3>
          <p className="text-muted-foreground mb-2">To provide personalized recommendations, we collect:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Height, weight, and body measurements</li>
            <li>Fitness goals and target weight</li>
            <li>Activity level and exercise habits</li>
            <li>Dietary preferences and restrictions</li>
            <li>Food consumption logs</li>
            <li>Workout history and progress data</li>
          </ul>

          <h3 className="font-medium text-foreground mt-4 mb-2">1.3 Technical Data</h3>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Device information (type, operating system)</li>
            <li>IP address and browser type</li>
            <li>App usage data and analytics</li>
            <li>Crash reports and error logs</li>
          </ul>

          <h3 className="font-medium text-foreground mt-4 mb-2">1.4 Images and Media</h3>
          <p className="text-muted-foreground">
            Food images uploaded for nutritional analysis are processed by AI and may be temporarily stored for service improvement.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">2. How We Use Your Information</h2>
          <p className="text-muted-foreground mb-3">We use collected information for:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li><strong>Service Delivery:</strong> Providing personalized meal plans, workout routines, and health recommendations</li>
            <li><strong>AI Analysis:</strong> Processing food images and generating nutritional insights</li>
            <li><strong>Progress Tracking:</strong> Monitoring your health journey and displaying analytics</li>
            <li><strong>Communication:</strong> Sending notifications, updates, and support responses</li>
            <li><strong>Improvement:</strong> Enhancing our AI models and Service features</li>
            <li><strong>Security:</strong> Detecting fraud and ensuring platform security</li>
            <li><strong>Legal Compliance:</strong> Meeting regulatory requirements</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">3. Legal Basis for Processing (GDPR)</h2>
          <p className="text-muted-foreground mb-3">For users in the EU/EEA, we process data based on:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li><strong>Consent:</strong> For health data processing and marketing communications</li>
            <li><strong>Contract:</strong> To provide the Service you requested</li>
            <li><strong>Legitimate Interest:</strong> For analytics and service improvement</li>
            <li><strong>Legal Obligation:</strong> To comply with applicable laws</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">4. Data Sharing and Disclosure</h2>
          <p className="text-muted-foreground mb-3">We may share your information with:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li><strong>Service Providers:</strong> Cloud hosting (Supabase), AI processing (OpenAI), analytics providers - all under strict data protection agreements</li>
            <li><strong>Legal Authorities:</strong> When required by law or to protect our rights</li>
            <li><strong>Business Transfers:</strong> In case of merger, acquisition, or sale of assets</li>
          </ul>
          <p className="text-muted-foreground mt-3">
            <strong>We do not sell your personal data to third parties.</strong>
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">5. Data Security</h2>
          <p className="text-muted-foreground mb-3">
            We implement industry-standard security measures as required by the IT Rules, 2011:
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>End-to-end encryption for data transmission (TLS/SSL)</li>
            <li>Encrypted storage of sensitive personal data</li>
            <li>Regular security audits and vulnerability assessments</li>
            <li>Access controls and authentication mechanisms</li>
            <li>Secure cloud infrastructure with data centers</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">6. Data Retention</h2>
          <p className="text-muted-foreground">
            We retain your personal data for as long as your account is active or as needed to provide services. Upon account deletion, we will delete or anonymize your data within 90 days, except where retention is required by law or for legitimate business purposes (such as fraud prevention).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">7. Your Rights</h2>
          
          <h3 className="font-medium text-foreground mt-4 mb-2">7.1 Under Indian Law (DPDPA 2023)</h3>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Right to access your personal data</li>
            <li>Right to correction of inaccurate data</li>
            <li>Right to erasure of personal data</li>
            <li>Right to grievance redressal</li>
            <li>Right to nominate another person to exercise your rights</li>
          </ul>

          <h3 className="font-medium text-foreground mt-4 mb-2">7.2 Under GDPR (EU/EEA Users)</h3>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Right to access and data portability</li>
            <li>Right to rectification and erasure</li>
            <li>Right to restrict processing</li>
            <li>Right to object to processing</li>
            <li>Right to withdraw consent</li>
            <li>Right to lodge a complaint with a supervisory authority</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">8. Children's Privacy</h2>
          <p className="text-muted-foreground">
            Our Service is not intended for children under 18 years of age. We do not knowingly collect personal information from children. If we discover that we have collected data from a child under 18, we will delete it immediately.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">9. International Data Transfers</h2>
          <p className="text-muted-foreground">
            Your data may be transferred to and processed in countries outside India. We ensure appropriate safeguards are in place, including Standard Contractual Clauses for EU data transfers, to protect your data in accordance with this Privacy Policy.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">10. Cookies and Tracking</h2>
          <p className="text-muted-foreground">
            We use essential cookies and local storage to maintain your session and preferences. We do not use third-party advertising cookies. Analytics cookies help us understand how you use the Service to improve it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">11. Third-Party Services</h2>
          <p className="text-muted-foreground mb-3">Our Service integrates with:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li><strong>Supabase:</strong> For authentication and database services</li>
            <li><strong>OpenAI:</strong> For AI-powered food analysis and recommendations</li>
          </ul>
          <p className="text-muted-foreground mt-3">
            These services have their own privacy policies, and we encourage you to review them.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">12. Changes to This Policy</h2>
          <p className="text-muted-foreground">
            We may update this Privacy Policy periodically. We will notify you of significant changes through the App or via email. The "Effective Date" at the top indicates when the policy was last revised.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">13. Grievance Officer</h2>
          <p className="text-muted-foreground mb-3">
            In accordance with the Information Technology Act, 2000 and rules made thereunder, the contact details of the Grievance Officer are:
          </p>
          <p className="text-muted-foreground">
            <strong>Grievance Officer:</strong> EnrFit AI Support Team<br />
            <strong>Email:</strong> grievance@enrfit.ai<br />
            <strong>Response Time:</strong> Within 30 days of receiving the complaint
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">14. Contact Us</h2>
          <p className="text-muted-foreground">
            For any questions or concerns about this Privacy Policy or our data practices, please contact us at:
          </p>
          <p className="text-muted-foreground mt-2">
            <strong>Email:</strong> privacy@enrfit.ai<br />
            <strong>Address:</strong> India
          </p>
        </section>

        <footer className="pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} EnrFit AI. All rights reserved.
          </p>
        </footer>
      </main>
    </div>
  );
}
