import { TitleSection } from "@/components/sections/title"
import { StudioSection } from "@/components/sections/studio"
import { SelectedWorkSection } from "@/components/sections/selected-work"
import { ServicesSection } from "@/components/sections/services"
import { HowIWorkSection } from "@/components/sections/how-i-work"
import { CostSection } from "@/components/sections/cost"
import { FieldNotesSection } from "@/components/sections/field-notes"
import { SignatureSection } from "@/components/sections/signature"

export default function Page() {
  return (
    <>
      <TitleSection />
      <StudioSection />
      <SelectedWorkSection />
      <ServicesSection />
      <HowIWorkSection />
      <CostSection />
      <FieldNotesSection />
      <SignatureSection />
    </>
  )
}
