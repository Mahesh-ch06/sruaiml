import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  FileText,
  Calendar,
  Mail,
  CreditCard,
  Clock,
  Info,
  UserX,
  Ban
} from "lucide-react";

const RefundCancellation = () => {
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
            <Badge variant="secondary" className="bg-red-100 text-red-700">
              <CreditCard className="h-3 w-3 mr-1" />
              Refund Policy
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <CreditCard className="h-4 w-4" />
            <span>Payment Policy</span>
          </div>
          <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
            Refund & 
            <span className="text-red-600"> Cancellation</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Please read our refund and cancellation policy carefully before making any payments or registrations 
            for SRUAIML services and events.
          </p>
          <div className="flex items-center justify-center space-x-2 mt-6 text-sm text-slate-500">
            <Calendar className="h-4 w-4" />
            <span>Last updated: {lastUpdated}</span>
          </div>
        </div>

        {/* Important Notice */}
        <Card className="mb-8 border-0 bg-gradient-to-r from-red-500 to-red-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <AlertTriangle className="h-8 w-8 text-white mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-xl font-bold mb-2">IMPORTANT NOTICE</h3>
                <p className="text-red-100 text-lg leading-relaxed">
                  <strong>Once you have registered for any SRUAIML service, event, workshop, or course, 
                  NO REFUND will be provided under any circumstances.</strong> Please read this policy 
                  carefully before proceeding with any payment.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Navigation */}
        <Card className="mb-8 border-0 bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span>Quick Navigation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { title: "Refund Eligibility", href: "#eligibility" },
                { title: "Timeline", href: "#timeline" },
                { title: "Return/Replacement", href: "#return" },
                { title: "Non-Refundable Items", href: "#non-refundable" },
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
          {/* Refunds and Returns Overview */}
          <Card className="border-0 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-8">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="inline-flex items-center space-x-2 bg-white/20 text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
                    <Info className="h-4 w-4" />
                    <span>Important</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-6">It outlines</h2>
                  <ul className="space-y-3 text-lg">
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <span>refund eligibility</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <span>timeline</span>
                    </li>
                    <li className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <span>return/replacement process.</span>
                    </li>
                  </ul>
                </div>
                
                <div className="bg-white rounded-lg p-6 ml-8 min-w-[300px]">
                  <h3 className="font-semibold text-slate-900 mb-4">Refunds and Returns</h3>
                  
                  <div className="space-y-4 text-sm">
                    <div>
                      <h4 className="font-medium text-slate-900 mb-1">• Refund Eligibility:</h4>
                      <p className="text-slate-600 text-xs">
                        <strong>NO REFUNDS</strong> will be provided once you register for any SRUAIML event, 
                        workshop, seminar, or course. All registrations are final and non-refundable.
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-slate-900 mb-1">• Timeline:</h4>
                      <p className="text-slate-600 text-xs">
                        Registration confirmation will be sent within 24 hours of payment. After confirmation, 
                        no refunds will be processed under any circumstances.
                      </p>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-slate-900 mb-1">• Return/Replacement Process:</h4>
                      <p className="text-slate-600 text-xs">
                        Since we conduct educational events (not physical products), returns are not applicable. 
                        Limited registration transfers may be available - contact us at aiml.club@sru.edu.in 
                        at least 72 hours before the event for transfer requests.
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-slate-200">
                    <h4 className="font-medium text-slate-900 mb-2">Non-Refundable/Non-Cancellable Items</h4>
                    <p className="text-slate-600 text-xs">
                      <strong>ALL SRUAIML services are non-refundable:</strong> Workshop registrations, 
                      course enrollments, event tickets, certification programs, membership fees, and 
                      digital learning materials. Once registered, no refunds will be provided.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Refund Eligibility */}
          <Card id="eligibility" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <span>1. Refund Eligibility</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-3">SRUAIML Refund Policy</h3>
                <p className="text-slate-700 leading-relaxed mb-4">
                  <strong>Important:</strong> Once you have registered for any SRUAIML service, event, workshop, or course, 
                  <span className="text-red-600 font-semibold"> NO REFUND will be provided under any circumstances.</span>
                </p>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Registration Policy:</h4>
                    <p className="text-slate-600 text-sm">
                      All registrations for SRUAIML events, workshops, courses, and services are final. 
                      Once payment is completed, you cannot get a refund regardless of the reason.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Covered Services:</h4>
                    <ul className="text-slate-600 text-sm space-y-1 ml-4">
                      <li>- Workshop and seminar registration fees</li>
                      <li>- Course enrollment and certification programs</li>
                      <li>- Event participation fees</li>
                      <li>- Membership subscriptions</li>
                      <li>- Digital resources and materials</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card id="timeline" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-6 w-6 text-blue-600" />
                <span>2. Timeline</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-3">Processing Timeline</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Registration Confirmation:</h4>
                    <p className="text-slate-600 text-sm">
                      Registration confirmations will be sent within <strong>24 hours</strong> of successful payment. 
                      After this confirmation, no refunds will be processed.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Event Cancellation by SRUAIML:</h4>
                    <p className="text-slate-600 text-sm">
                      If SRUAIML cancels an event, refunds will be processed within <strong>7-10 business days</strong> 
                      after the cancellation announcement. This is the only scenario where refunds are available.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Transfer Processing:</h4>
                    <p className="text-slate-600 text-sm">
                      Registration transfers (where permitted) will be processed within <strong>3-5 business days</strong> 
                      of approval, subject to availability in the target event.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Return/Replacement Process */}
          <Card id="return" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <UserX className="h-6 w-6 text-purple-600" />
                <span>3. Return/Replacement Process</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-semibold text-purple-800 mb-3">Alternative Options</h3>
                <p className="text-slate-700 mb-4">
                  Since refunds are not available, SRUAIML offers limited alternative options in specific circumstances:
                </p>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Registration Transfer:</h4>
                    <p className="text-slate-600 text-sm mb-2">
                      To transfer your registration to another person or future event, please contact us at 
                      <strong> aiml.club@sru.edu.in</strong> with the following information:
                    </p>
                    <ul className="text-slate-600 text-sm space-y-1 ml-4">
                      <li>- Your registration details and payment receipt</li>
                      <li>- Reason for transfer request</li>
                      <li>- Substitute participant information (if applicable)</li>
                      <li>- Preferred alternative event (if applicable)</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Transfer Conditions:</h4>
                    <ul className="text-slate-600 text-sm space-y-1 ml-4">
                      <li>- Request must be made at least 72 hours before the event</li>
                      <li>- Substitute must meet all eligibility requirements</li>
                      <li>- Administrative fee of ₹100 may apply</li>
                      <li>- Subject to availability and approval</li>
                      <li>- Maximum one transfer per registration</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">• Digital Materials:</h4>
                    <p className="text-slate-600 text-sm">
                      For digital courses and materials, ensure you have the correct system requirements 
                      before purchase. Technical support is available, but no refunds for compatibility issues.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Non-Refundable Items */}
          <Card id="non-refundable" className="border-0 bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Ban className="h-6 w-6 text-red-600" />
                <span>4. Non-Refundable/Non-Cancellable Items</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-red-800 mb-3">All SRUAIML Services Are Non-Refundable</h3>
                    <p className="text-red-700 mb-4">
                      The following products and services cannot be refunded or cancelled under any circumstances:
                    </p>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-red-800 mb-2">Educational Services:</h4>
                        <ul className="text-red-700 text-sm space-y-1 ml-4">
                          <li>- Workshop registration fees</li>
                          <li>- Course enrollment payments</li>
                          <li>- Certification program fees</li>
                          <li>- Seminar and conference tickets</li>
                          <li>- Masterclass sessions</li>
                        </ul>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-red-800 mb-2">Digital Products:</h4>
                        <ul className="text-red-700 text-sm space-y-1 ml-4">
                          <li>- Digital course materials</li>
                          <li>- E-books and research papers</li>
                          <li>- Online resource access</li>
                          <li>- Software licenses</li>
                          <li>- Membership subscriptions</li>
                        </ul>
                      </div>
                    </div>
                    
                    <div className="mt-4 p-3 bg-red-100 rounded">
                      <p className="text-red-800 text-sm font-medium">
                        ⚠️ Important: This policy applies even in cases of personal emergencies, 
                        schedule conflicts, or changes in academic plans.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card id="contact" className="border-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="h-6 w-6" />
                <span>7. Contact Information for Payment Issues</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-blue-100 leading-relaxed">
                For any questions about payments, registrations, or this refund policy, please contact us:
              </p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-white">Payment Support</h4>
                  <div className="space-y-2">
                    <p className="text-white">
                      <strong>Email:</strong> aiml.club@sru.edu.in
                    </p>
                    <p className="text-white">
                      <strong>Phone:</strong> +91 7013295712
                    </p>
                    <p className="text-white">
                      <strong>Support Hours:</strong> Mon-Fri, 9 AM - 6 PM
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-white">Office Address</h4>
                  <div className="space-y-2">
                    <p className="text-white">
                      SRUAIML Club Office<br />
                      SR University<br />
                      Warangal, Telangana<br />
                      India - 506371
                    </p>
                  </div>
                </div>
              </div>
              
              <Separator className="bg-white/20 my-6" />
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/contact">
                  <Button variant="secondary" className="bg-white text-blue-600 hover:bg-blue-50">
                    Contact Support
                  </Button>
                </Link>
                <Link to="/terms">
                  <Button variant="outline" className="border-white text-white hover:bg-white/10">
                    View Terms & Conditions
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

          {/* Final Acknowledgment */}
          <Card className="border-0 bg-red-50 border-red-200">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-6 w-6 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-2">Final Acknowledgment</h3>
                  <p className="text-red-800 leading-relaxed">
                    By making any payment to SRUAIML, you acknowledge that you have read, understood, 
                    and agree to this Refund and Cancellation Policy. You understand that all payments 
                    are final and non-refundable except in cases where SRUAIML cancels the service or event.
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

export default RefundCancellation;
