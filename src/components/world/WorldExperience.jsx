import { certifications } from '../../data/journey'
import AboutPanel from './panels/AboutPanel'
import SkillsPanel from './panels/SkillsPanel'
import ServicesPanel from './panels/ServicesPanel'
import ProjectsPanel from './panels/ProjectsPanel'
import JourneyPanel from './panels/JourneyPanel'
import CredentialsPanel from './panels/CredentialsPanel'
import ContactPanel from './panels/ContactPanel'
import EndingPanel from './panels/EndingPanel'

export default function WorldExperience() {
  return (
    <div className="world-track is-static" data-mode="static">
      <div className="world-stage is-static" data-mode="static">
        <AboutPanel visible />
        <SkillsPanel visible />
        <ServicesPanel visible />
        <ProjectsPanel visible projectIndex={0} staticMode />
        <JourneyPanel visible />
        {certifications.length > 0 && <CredentialsPanel visible items={certifications} />}
        <ContactPanel visible />
        <EndingPanel visible />
      </div>
    </div>
  )
}
