import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function TermsOfService() {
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
          <h1 className="text-xl font-bold text-foreground">Terms of Service</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <section>
          <p className="text-muted-foreground mb-4">
            <strong>Effective Date:</strong> December 16, 2024
          </p>
          <p className="text-muted-foreground">
            Welcome to EnrFit AI. These Terms of Service ("Terms") govern your access to and use of the EnrFit AI application ("App", "Service"), operated by EnrFit AI ("we", "us", "our"). By accessing or using the Service, you agree to be bound by these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground">
            By creating an account or using our Service, you confirm that you are at least 18 years of age (or the age of majority in your jurisdiction) and have the legal capacity to enter into these Terms. If you are using the Service on behalf of an organization, you represent that you have the authority to bind that organization to these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">2. Description of Service</h2>
          <p className="text-muted-foreground mb-3">
            EnrFit AI provides AI-powered health and fitness guidance, including:
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Personalized nutrition and meal planning recommendations</li>
            <li>Custom workout routines and exercise guidance</li>
            <li>Health progress tracking and analytics</li>
            <li>Food analysis through image recognition</li>
            <li>Wellness insights and recommendations</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">3. Medical Disclaimer</h2>
          <p className="text-muted-foreground mb-3">
            <strong>IMPORTANT:</strong> EnrFit AI is not a medical service and does not provide medical advice, diagnosis, or treatment. The information provided through the Service is for general informational and educational purposes only.
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Always consult a qualified healthcare professional before starting any diet, exercise, or wellness program</li>
            <li>Do not disregard professional medical advice based on information from this App</li>
            <li>If you have any medical conditions, allergies, or health concerns, consult your doctor before using our recommendations</li>
            <li>In case of emergency, contact emergency services immediately</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">4. User Accounts</h2>
          <p className="text-muted-foreground mb-3">To use certain features, you must create an account. You agree to:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Provide accurate and complete information during registration</li>
            <li>Maintain the security of your account credentials</li>
            <li>Notify us immediately of any unauthorized access</li>
            <li>Be responsible for all activities under your account</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">5. User Responsibilities</h2>
          <p className="text-muted-foreground mb-3">You agree not to:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Use the Service for any unlawful purpose</li>
            <li>Attempt to gain unauthorized access to the Service</li>
            <li>Interfere with or disrupt the Service's functionality</li>
            <li>Upload malicious content or viruses</li>
            <li>Impersonate others or misrepresent your affiliation</li>
            <li>Use the Service to harm others or promote dangerous activities</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">6. Intellectual Property</h2>
          <p className="text-muted-foreground">
            All content, features, and functionality of the Service, including but not limited to text, graphics, logos, icons, images, audio, software, and the compilation thereof, are the exclusive property of EnrFit AI or its licensors and are protected by Indian and international copyright, trademark, and other intellectual property laws.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">7. User Content</h2>
          <p className="text-muted-foreground">
            You retain ownership of content you upload (such as food images). By uploading content, you grant us a non-exclusive, worldwide, royalty-free license to use, process, and analyze such content solely for the purpose of providing the Service to you.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">8. Limitation of Liability</h2>
          <p className="text-muted-foreground mb-3">
            To the maximum extent permitted by applicable law, EnrFit AI and its affiliates shall not be liable for:
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
            <li>Any indirect, incidental, special, consequential, or punitive damages</li>
            <li>Loss of profits, data, or other intangible losses</li>
            <li>Any damages resulting from reliance on AI-generated recommendations</li>
            <li>Health outcomes resulting from following the Service's suggestions</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">9. Indemnification</h2>
          <p className="text-muted-foreground">
            You agree to indemnify and hold harmless EnrFit AI, its officers, directors, employees, and agents from any claims, damages, losses, or expenses arising from your use of the Service or violation of these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">10. Termination</h2>
          <p className="text-muted-foreground">
            We reserve the right to suspend or terminate your access to the Service at any time, with or without cause or notice. Upon termination, your right to use the Service will immediately cease.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">11. Governing Law</h2>
          <p className="text-muted-foreground">
            These Terms shall be governed by and construed in accordance with the laws of India, including the Information Technology Act, 2000 and the Consumer Protection Act, 2019, without regard to conflict of law principles. Any disputes shall be subject to the exclusive jurisdiction of the courts in India.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">12. Changes to Terms</h2>
          <p className="text-muted-foreground">
            We may update these Terms from time to time. We will notify you of any material changes by posting the new Terms on the App and updating the "Effective Date." Your continued use of the Service after such changes constitutes acceptance of the new Terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">13. Contact Us</h2>
          <p className="text-muted-foreground">
            If you have any questions about these Terms, please contact us at:
          </p>
          <p className="text-muted-foreground mt-2">
            <strong>Email:</strong> support@enrfit.ai<br />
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
