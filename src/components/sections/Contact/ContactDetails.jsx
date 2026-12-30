import { cvConfig } from '../../../config/cvConfig'
import { Mail, MapPin, Phone, GitBranch, BriefcaseBusiness, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { personal } from '../../../data/personal'
import { copyText } from '../../../utils/contactHelpers'

export default function ContactDetails({ onFeedback }) {
  const [feedback, setFeedback] = useState('')
  const copyEmail = async () => {
    try {
      await copyText(personal.email)
      setFeedback('Email address copied.')
      onFeedback('Email address copied.')
    } catch {
      setFeedback('Copy unavailable. You can select the email address directly.')
      onFeedback('Copy unavailable. You can select the email address directly.')
    }
  }

  return (
    <div className="contact-details">
      <a href={`mailto:${personal.email}`}><Mail size={18} /><span><small>Email</small>{personal.email}</span></a>
      <a href={`tel:${personal.phoneLink}`}><Phone size={18} /><span><small>Phone</small>{personal.phone}</span></a>
      <div><MapPin size={18} /><span><small>Location</small>{personal.location}</span></div>
      <div className="contact-socials" aria-label="Social profiles">
        <a href={personal.github} target="_blank" rel="noreferrer" aria-label="Visit Suhaib's GitHub profile"><GitBranch size={18} /></a>
        <a href={personal.linkedin} target="_blank" rel="noreferrer" aria-label="Visit Suhaib's LinkedIn profile"><BriefcaseBusiness size={18} /></a>
        <a href={`${personal.whatsapp}?text=${encodeURIComponent('Hi Suhaib, I visited your portfolio and would like to discuss a project with you.')}`} target="_blank" rel="noreferrer" aria-label="Contact Suhaib on WhatsApp"><MessageCircle size={18} /></a>
      </div>
      {cvConfig.available && <a href={cvConfig.publicPath} download={cvConfig.filename}>Download CV</a>}
      <button type="button" className="copy-email" onClick={copyEmail}>Copy email address</button>
      {feedback && <p className="contact-feedback" role="status">{feedback}</p>}
    </div>
  )
}
