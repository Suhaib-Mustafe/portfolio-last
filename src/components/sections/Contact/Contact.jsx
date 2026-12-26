import ContactDetails from './ContactDetails'
import ContactForm from './ContactForm'
import SectionHeading from '../../common/SectionHeading'

export default function Contact() {
  return (
    <section className="chapter contact-chapter" id="contact">
      <div className="contact-grid">
        <div className="contact-copy reveal">
          <SectionHeading number="08" label="CONTACT" title="Let's build" accent="something together." supporting="Have a project in mind, a business challenge to solve, or an opportunity to discuss? I'd love to hear from you." />
          <ContactDetails onFeedback={(message) => window.dispatchEvent(new CustomEvent('portfolio-feedback', { detail: message }))} />
        </div>
        <div className="contact-form-wrap reveal">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
