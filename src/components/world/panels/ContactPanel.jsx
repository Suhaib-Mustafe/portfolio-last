import ContactDetails from '../../sections/Contact/ContactDetails'
import ContactForm from '../../sections/Contact/ContactForm'
import SectionHeading from '../../common/SectionHeading'

export default function ContactPanel({ visible }) {
  return (
    <section
      id="contact"
      className={`world-panel contact-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="contact-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="contact-cine">
        <div className="contact-cine-left">
          <div className="contact-cine-head rv">
            <SectionHeading
              number="08"
              label="HAVE AN IDEA?"
              title="Let's build"
              accent="something together."
              supporting="Have a project in mind, a business challenge to solve, or an opportunity to discuss? I'd love to hear from you."
            />
          </div>
          <div className="contact-cine-details rv">
            <ContactDetails onFeedback={(message) => window.dispatchEvent(new CustomEvent('portfolio-feedback', { detail: message }))} />
          </div>
        </div>
        <div className="contact-cine-form rv">
          <div className="contact-form-shell">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}
