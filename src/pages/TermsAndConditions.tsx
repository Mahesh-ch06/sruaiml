import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Shield, 
  Users, 
  BookOpen, 
  AlertTriangle, 
  CheckCircle, 
  FileText,
  Calendar,
  Mail,
  Scale
} from "lucide-react";

const TermsAndConditions = () => {
  const lastUpdated = "August 28, 2025";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Navigation Header */}
      <div className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link 
              to="/" 
              className="flex items-center space-x-2 text-slate-600 hover:text-blue-600 transition-colors group"
            >
              <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">Back to Home</span>
            </Link>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              <Scale className="h-3 w-3 mr-1" />
              Legal
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <FileText className="h-4 w-4" />
            <span>Legal Documentation</span>
          </div>
          <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
            Terms & 
            <span className="text-blue-600"> Conditions</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Please read these terms and conditions carefully before using the SRUAIML platform and services.
          </p>
          <div className="flex items-center justify-center space-x-2 mt-6 text-sm text-slate-500">
            <Calendar className="h-4 w-4" />
            <span>Last updated: {lastUpdated}</span>
          </div>
        </div>

        {/* Quick Navigation */}
        <Card className="mb-8 border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <span>Quick Navigation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { title: "Acceptance", href: "#acceptance" },
                { title: "Service Details", href: "#service" },
                { title: "User Responsibilities", href: "#responsibilities" },
                { title: "Payment Terms", href: "#payment" },
                { title: "Usage Restrictions", href: "#restrictions" },
                { title: "Intellectual Property", href: "#ip" },
                { title: "Limitations of Liability", href: "#liability" },
                { title: "Dispute Resolution", href: "#disputes" },
                { title: "Termination", href: "#termination" },
                { title: "Contact", href: "#contact" }
              ].map((item, index) => (
                <a 
                  key={index}
                  href={item.href}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline"
                >
                  {item.title}
                </a>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Acceptance of Terms */}
          <Card id="acceptance" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <span>1. Acceptance of Terms</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-700 leading-relaxed">
                By accessing and using the SRUAIML (SR University Artificial Intelligence and Machine Learning Club) 
                platform, website, and services, you accept and agree to be bound by the terms and provision of this agreement.
              </p>
              <p className="text-slate-700 leading-relaxed">
                If you do not agree to abide by the above, please do not use this service. These terms apply to all 
                visitors, users, and others who access or use the service.
              </p>
            </CardContent>
          </Card>

          {/* User Accounts */}
          <Card id="accounts" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-6 w-6 text-blue-600" />
                <span>2. Service/Product Details & User Responsibilities</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h3 className="font-semibold text-slate-900">2.1 Service/Product Details</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-slate-700 leading-relaxed">
                  <strong>Service/Product:</strong> We offer services and products designed for the purpose of advancing AI and Machine Learning education at SR University, including:
                </p>
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4 mt-3">
                  <li>Educational workshops and seminars on AI/ML topics</li>
                  <li>Access to learning resources and research materials</li>
                  <li>Project collaboration platforms and tools</li>
                  <li>Community networking and mentorship programs</li>
                  <li>Technical skill development courses and certifications</li>
                  <li>Research publication and presentation opportunities</li>
                </ul>
              </div>
              
              <h3 className="font-semibold text-slate-900 mt-6">2.2 User Responsibilities</h3>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-slate-700 leading-relaxed mb-3">
                  <strong>Users are responsible for:</strong>
                </p>
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li>Providing accurate information when registering for services</li>
                  <li>Maintaining the confidentiality of their account credentials</li>
                  <li>Using services and resources in accordance with educational purposes</li>
                  <li>Respecting intellectual property rights of materials and content</li>
                  <li>Following academic integrity guidelines in all activities</li>
                  <li>Complying with applicable laws while using our services</li>
                  <li>Reporting any misuse or violations to SRUAIML administrators</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Payment Terms & Usage Restrictions */}
          <Card id="payment" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-6 w-6 text-purple-600" />
                <span>3. Payment Terms, Usage Restrictions & Intellectual Property</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-slate-900">3.1 Payment Terms</h3>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mt-3">
                  <p className="text-slate-700 leading-relaxed mb-3">
                    <strong>Payment Policy:</strong> Payments for our services/products are due as per specified payment terms. 
                    For premium workshops and specialized courses:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                    <li>Registration fees (e.g., monthly, annually) must be made via accepted payment methods</li>
                    <li>Failure to make timely payments may result in suspension or termination of services</li>
                    <li>Refunds are subject to our refund policy terms and conditions</li>
                    <li>All fees are non-transferable unless explicitly stated otherwise</li>
                  </ul>
                  <p className="text-sm text-slate-600 mt-3 italic">
                    Note: Many SRUAIML services are provided free of charge to SR University students.
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">3.2 Usage Restrictions</h3>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-red-800 font-medium mb-2">Users may not use our services/products for:</p>
                      <ul className="list-disc list-inside space-y-1 text-red-700 text-sm ml-4">
                        <li>Unlawful purposes or in any manner that could harm our operations or reputation</li>
                        <li>Commercial exploitation without explicit written permission</li>
                        <li>Unauthorized use or distribution of our intellectual property</li>
                        <li>Violating academic integrity or plagiarizing content</li>
                        <li>Accessing or attempting to access restricted areas of our systems</li>
                        <li>Sharing account credentials with unauthorized individuals</li>
                        <li>Activities that violate SR University policies and guidelines</li>
                      </ul>
                      <p className="text-red-800 mt-3 font-medium">
                        Unauthorized use or distribution of our intellectual property is strictly prohibited.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">3.3 Intellectual Property Ownership</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-slate-700 leading-relaxed mb-3">
                    <strong>Intellectual Property:</strong> All content, including text, graphics, logos, and software, is the property of SRUAIML and SR University and is protected by intellectual property laws.
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                    <li>Users are granted a limited, non-exclusive license to use our services/products for personal or business use in accordance with these terms</li>
                    <li>Course materials, research papers, and educational content remain property of their respective creators</li>
                    <li>Student projects and contributions may be showcased with proper attribution</li>
                    <li>Any derivative works must acknowledge SRUAIML as the source</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Limitations of Liability & Dispute Resolution */}
          <Card id="liability" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
                <span>4. Limitations of Liability & Dispute Resolution</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-slate-900">4.1 Limitations of Liability</h3>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-slate-700 leading-relaxed mb-3">
                    <strong>SRUAIML</strong> is not liable for any indirect, incidental, or consequential damages arising from the use or inability to use our services/products.
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                    <li>Our total liability is limited to the amount paid by you for the service/product</li>
                    <li>We do not guarantee uninterrupted access to services or error-free operation</li>
                    <li>Loss of data, academic progress, or opportunities due to service interruption</li>
                    <li>Damages resulting from user negligence or misuse of services</li>
                    <li>Third-party content or services accessed through our platform</li>
                  </ul>
                  <p className="text-slate-600 text-sm mt-3 italic">
                    Some jurisdictions do not allow limitation of liability, so these limitations may not apply to you.
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900">4.2 Dispute Resolution</h3>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-slate-700 leading-relaxed mb-3">
                    <strong>Dispute Resolution Process:</strong> Any disputes arising out of or related to these terms or the use of our services/products will be resolved through:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-slate-700 ml-4">
                    <li><strong>Informal Resolution:</strong> First attempt to resolve any issues informally by contacting us at our designated contact information</li>
                    <li><strong>Mediation:</strong> If informal resolution fails, disputes will be resolved through mediation with a neutral third party</li>
                    <li><strong>Arbitration:</strong> Final disputes may be subject to binding arbitration under the rules of academic dispute resolution</li>
                    <li><strong>Jurisdiction:</strong> Any legal proceedings will be conducted in the jurisdiction of Telangana, India</li>
                  </ol>
                  <p className="text-slate-600 text-sm mt-3">
                    Users agree to first attempt to resolve any issues informally by contacting us before pursuing formal dispute resolution.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Termination */}
          <Card id="termination" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-6 w-6 text-red-600" />
                <span>5. Account Management & Termination</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h3 className="font-semibold text-slate-900">5.1 Account Creation & Management</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-slate-700 leading-relaxed mb-3">
                  <strong>Account Requirements:</strong>
                </p>
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li>You must be a current student, faculty, or staff member of SR University to create an account</li>
                  <li>You must provide accurate, current, and complete information during registration</li>
                  <li>You are responsible for safeguarding your account credentials</li>
                  <li>You must immediately notify us of any unauthorized use of your account</li>
                  <li>One person may not maintain more than one account without authorization</li>
                </ul>
              </div>

              <h3 className="font-semibold text-slate-900 mt-6">5.2 Termination by User</h3>
              <p className="text-slate-700 leading-relaxed">
                You may terminate your account at any time by contacting us at aiml.club@sru.edu.in or using the account 
                deletion feature in your profile settings. Upon termination, you will lose access to all premium features and stored data.
              </p>
              
              <h3 className="font-semibold text-slate-900 mt-6">5.3 Termination by SRUAIML</h3>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-slate-700 leading-relaxed mb-3">
                  We may terminate or suspend your account and access to the platform immediately, without prior notice, for:
                </p>
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li>Conduct that violates these terms or is harmful to other users</li>
                  <li>Misuse of platform resources or intellectual property</li>
                  <li>Violation of SR University policies and guidelines</li>
                  <li>Academic misconduct or integrity violations</li>
                  <li>Extended periods of inactivity (12+ months)</li>
                </ul>
              </div>
              
              <h3 className="font-semibold text-slate-900 mt-6">5.4 Effect of Termination</h3>
              <p className="text-slate-700 leading-relaxed">
                Upon termination, your right to use the platform will cease immediately. All provisions 
                that should survive termination shall survive, including ownership provisions, 
                limitation of liability, and dispute resolution procedures.
              </p>
            </CardContent>
          </Card>

          {/* Changes to Terms */}
          <Card className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-6 w-6 text-blue-600" />
                <span>6. Changes to Terms & Service Updates</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h3 className="font-semibold text-slate-900">6.1 Terms Modification</h3>
              <p className="text-slate-700 leading-relaxed">
                We reserve the right to modify or replace these terms at any time to reflect changes in our services, 
                legal requirements, or university policies. If a revision is material, we will provide at least 30 days 
                notice prior to any new terms taking effect through:
              </p>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4 mt-3">
                <li>Email notifications to registered users</li>
                <li>Platform announcements and notifications</li>
                <li>Updates posted on our website and dashboard</li>
              </ul>
              
              <h3 className="font-semibold text-slate-900 mt-6">6.2 Service Updates & Modifications</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-slate-700 leading-relaxed mb-3">
                  SRUAIML may update, modify, or discontinue services at any time to improve user experience:
                </p>
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li>New features and educational tools may be added regularly</li>
                  <li>Existing features may be modified or improved based on user feedback</li>
                  <li>Some services may be temporarily unavailable for maintenance</li>
                  <li>Deprecated features will be announced with reasonable notice</li>
                </ul>
              </div>
              
              <h3 className="font-semibold text-slate-900 mt-6">6.3 Acceptance of Changes</h3>
              <p className="text-slate-700 leading-relaxed">
                Your continued use of the platform after any such changes constitutes your acceptance 
                of the new terms. If you do not agree to the modified terms, you must discontinue use of our services.
              </p>
            </CardContent>
          </Card>

          {/* Privacy & Data Protection */}
          <Card className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-6 w-6 text-green-600" />
                <span>7. Privacy Policy & Data Protection</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <h3 className="font-semibold text-slate-900">7.1 Data Collection & Usage</h3>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-slate-700 leading-relaxed mb-3">
                  We collect and use information to provide better educational services:
                </p>
                <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                  <li><strong>Personal Information:</strong> Name, email, student ID, academic details</li>
                  <li><strong>Academic Data:</strong> Course progress, project submissions, participation records</li>
                  <li><strong>Usage Data:</strong> Platform interaction, learning patterns, feedback</li>
                  <li><strong>Communication Data:</strong> Messages, forum posts, collaboration activities</li>
                </ul>
              </div>
              
              <h3 className="font-semibold text-slate-900 mt-6">7.2 Data Protection Measures</h3>
              <p className="text-slate-700 leading-relaxed">
                We implement industry-standard security measures to protect your personal information against 
                unauthorized access, alteration, disclosure, or destruction. This includes encryption, secure 
                servers, regular security audits, and access controls.
              </p>
              
              <h3 className="font-semibold text-slate-900 mt-6">7.3 Data Sharing & Third Parties</h3>
              <p className="text-slate-700 leading-relaxed">
                We do not sell or rent your personal information to third parties. Data may only be shared 
                with SR University administration for academic purposes or as required by law.
              </p>

              <h3 className="font-semibold text-slate-900 mt-6">7.4 User Rights</h3>
              <ul className="list-disc list-inside space-y-2 text-slate-700 ml-4">
                <li>Right to access your personal data</li>
                <li>Right to correct inaccurate information</li>
                <li>Right to request data deletion (subject to academic record requirements)</li>
                <li>Right to data portability where technically feasible</li>
              </ul>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card id="contact" className="border-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="h-6 w-6" />
                <span>8. Contact Information & Legal Notices</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-blue-100 leading-relaxed">
                If you have any questions about these Terms and Conditions, legal matters, or need clarification 
                on any policies, please contact us through the following channels:
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-white">Primary Contact</h4>
                  <div className="space-y-2">
                    <p className="text-white">
                      <strong>Email:</strong> aiml.club@sru.edu.in
                    </p>
                    <p className="text-white">
                      <strong>Phone:</strong> +91 7013295712
                    </p>
                    <p className="text-white">
                      <strong>Response Time:</strong> Within 48 hours
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-white">Physical Address</h4>
                  <div className="space-y-2">
                    <p className="text-white">
                      <strong>Address:</strong><br />
                      SRUAIML Club<br />
                      SR University<br />
                      Warangal, Telangana<br />
                      India - 506371
                    </p>
                  </div>
                </div>
              </div>
              
              <Separator className="bg-white/20 my-6" />
              
              <div className="space-y-3">
                <h4 className="font-semibold text-white">Legal & Administrative</h4>
                <p className="text-blue-100 text-sm">
                  For legal disputes, compliance issues, or formal complaints, please contact SR University's 
                  legal department in addition to the SRUAIML team. All formal legal notices should be sent 
                  in writing to the physical address above.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-6">
                <Link to="/contact">
                  <Button variant="secondary" className="bg-white text-blue-600 hover:bg-blue-50">
                    Contact Us
                  </Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" className="border-white text-white hover:bg-white/10">
                    Back to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Acknowledgment */}
          <Card className="border-0 bg-green-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-6 w-6 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-green-900 mb-2">Acknowledgment</h3>
                  <p className="text-green-800 leading-relaxed">
                    By using the SRUAIML platform, you acknowledge that you have read these Terms and Conditions, 
                    understand them, and agree to be bound by them. If you do not agree to these terms, 
                    you must not use our platform.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
