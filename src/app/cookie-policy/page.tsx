export default function CookiePolicyPage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12">
      <div className="flex flex-col justify-center items-center mb-12">
        <h1 className="text-5xl font-semibold mb-6">Cookie Policy</h1>
        <span className="text-center text-gray-600">
          Last updated: {new Date().toLocaleDateString()}
        </span>
      </div>

      <div className="prose prose-lg max-w-none">
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">1. What Are Cookies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Cookies are small text files that are placed on your computer or
            mobile device when you visit our website. They are widely used to
            make websites work more efficiently and to provide information to
            website owners about user behavior.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">2. How We Use Cookies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            UTIP uses cookies to enhance your experience on our website. We use
            cookies for:
          </p>
          <ul className="list-disc list-inside text-gray-700 mb-4 ml-4">
            <li>Keeping you logged in during your visit</li>
            <li>Remembering your preferences and settings</li>
            <li>Understanding how you use our website</li>
            <li>Providing personalized content and recommendations</li>
            <li>Improving our website functionality and performance</li>
            <li>Delivering relevant advertisements (if applicable)</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            3. Types of Cookies We Use
          </h2>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3">Essential Cookies</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              These cookies are necessary for the website to function properly.
              They enable basic functions like page navigation, access to secure
              areas, and user authentication. The website cannot function
              properly without these cookies.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3">Performance Cookies</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              These cookies collect information about how visitors use our
              website, such as which pages are visited most often and if users
              receive error messages. This information helps us improve how our
              website works.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3">
              Functionality Cookies
            </h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              These cookies allow our website to remember choices you make (such
              as your username, language preference, or region) and provide
              enhanced, personalized features.
            </p>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3">
              Targeting/Advertising Cookies
            </h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              These cookies are used to deliver advertisements that are relevant
              to you and your interests. They also help limit the number of
              times you see an advertisement and measure the effectiveness of
              advertising campaigns.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            4. Third-Party Cookies
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Some cookies on our website are set by third-party services. We may
            use third-party services for analytics, advertising, and social
            media features. These services may set their own cookies to track
            your activity across different websites.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            Third-party services we may use include:
          </p>
          <ul className="list-disc list-inside text-gray-700 mb-4 ml-4">
            <li>Google Analytics (for website analytics)</li>
            <li>Payment processors (Stripe)</li>
            <li>Authentication services (Kinde)</li>
            <li>Social media platforms</li>
            <li>Video hosting services (YouTube)</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            5. Managing Your Cookie Preferences
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            You have several options for managing cookies:
          </p>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3">Browser Settings</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              Most web browsers allow you to control cookies through their
              settings. You can:
            </p>
            <ul className="list-disc list-inside text-gray-700 mb-4 ml-4">
              <li>View what cookies are stored on your device</li>
              <li>Delete existing cookies</li>
              <li>Block cookies from specific websites</li>
              <li>Block all cookies</li>
              <li>Get notified when cookies are being set</li>
            </ul>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-3">
              Browser-Specific Instructions
            </h3>
            <ul className="list-disc list-inside text-gray-700 mb-4 ml-4">
              <li>
                <strong>Chrome:</strong> Settings → Privacy and Security →
                Cookies and other site data
              </li>
              <li>
                <strong>Firefox:</strong> Options → Privacy & Security → Cookies
                and Site Data
              </li>
              <li>
                <strong>Safari:</strong> Preferences → Privacy → Cookies and
                website data
              </li>
              <li>
                <strong>Edge:</strong> Settings → Site permissions → Cookies and
                site data
              </li>
            </ul>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            6. Impact of Disabling Cookies
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            While you can browse our website with cookies disabled, please note
            that disabling cookies may affect your experience:
          </p>
          <ul className="list-disc list-inside text-gray-700 mb-4 ml-4">
            <li>You may need to re-enter information more frequently</li>
            <li>Some features may not work properly</li>
            <li>Personalized content may not be available</li>
            <li>You may be automatically signed out</li>
            <li>Some pages may load more slowly</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">7. Cookie Consent</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            By continuing to use our website after being informed about our use
            of cookies, you consent to our use of cookies as described in this
            policy. You can withdraw your consent at any time by adjusting your
            browser settings or contacting us directly.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            8. Updates to This Cookie Policy
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We may update this Cookie Policy from time to time to reflect
            changes in our practices or for other operational, legal, or
            regulatory reasons. We encourage you to review this policy
            periodically to stay informed about how we use cookies.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">9. Contact Us</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            If you have any questions about our use of cookies or this Cookie
            Policy, please contact us:
          </p>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-700">
              Email: info@msu.institute
              <br />
              Website: msu.institute
              <br />
              <br />
              We will respond to your inquiry within 30 days.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
