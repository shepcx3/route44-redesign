/**
 * Team roster as published on route44.ca/our-team (December 2026).
 * Names, roles and portraits need a current-roster check before launch
 * (docs/APPROVALS.md). Staff email addresses are intentionally not published here.
 */
import type { TeamMember } from './types'

import anthonySeydel from '@/assets/team/anthony-seydel.jpg'
import benSmith from '@/assets/team/ben-smith.jpg'
import dakotaSmith from '@/assets/team/dakota-smith.jpg'
import davidSmulowitz from '@/assets/team/david-smulowitz.jpg'
import emilyHellewellClews from '@/assets/team/emily-hellewell-clews.jpg'
import ericCofer from '@/assets/team/eric-cofer.jpg'
import ericJay from '@/assets/team/eric-jay.jpg'
import jareenEvicner from '@/assets/team/jareen-evicner.jpg'
import jingloBertil from '@/assets/team/jinglo-bertil.jpg'
import justinVickers from '@/assets/team/justin-vickers.jpg'
import kaitChurch from '@/assets/team/kait-church.jpg'
import kellanJay from '@/assets/team/kellan-jay.jpg'
import kevinMondoux from '@/assets/team/kevin-mondoux.jpg'
import lisaKrula from '@/assets/team/lisa-krula.jpg'
import nickKrula from '@/assets/team/nick-krula.jpg'
import pawelKloczko from '@/assets/team/pawel-kloczko.jpg'
import ryanLawrence from '@/assets/team/ryan-lawrence.jpg'
import vinceMarcello from '@/assets/team/vince-marcello.jpg'

export { default as founderPortrait } from '@/assets/team/anthony-seydel-founder.jpg'

export const team: readonly TeamMember[] = [
  { name: 'Anthony Seydel', role: 'President', team: 'Leadership & client service', photo: anthonySeydel },
  { name: 'Justin Vickers', role: 'VP Sales & Operations', team: 'Leadership & client service', photo: justinVickers },
  { name: 'Kellan Jay', role: 'Director, Sales', team: 'Leadership & client service', photo: kellanJay },
  { name: 'Lisa Krula', role: 'Director, Client Experience', team: 'Leadership & client service', photo: lisaKrula },
  { name: 'Eric Jay', role: 'Director, Business Development', team: 'Leadership & client service', photo: ericJay },
  { name: 'Natasha Budovitch', role: 'Creative Specialist & Project Manager', team: 'Leadership & client service' },
  { name: 'Spencer Knox', role: 'West Coast Manager', team: 'Leadership & client service' },
  { name: 'Kait Church', role: 'Project Manager', team: 'Leadership & client service', photo: kaitChurch },
  {
    name: 'Emily Hellewell Clews',
    role: 'Project Manager',
    team: 'Leadership & client service',
    photo: emilyHellewellClews,
  },
  { name: 'Anthony Girgenti', role: 'Student Coordinator', team: 'Leadership & client service' },
  {
    name: 'Pawel Kloczko',
    role: 'Director, Logistics & Warehousing',
    team: 'Logistics & installation',
    photo: pawelKloczko,
  },
  { name: 'Ryan Lawrence', role: 'Field Manager', team: 'Logistics & installation', photo: ryanLawrence },
  { name: 'Kevin Mondoux', role: 'Field Manager', team: 'Logistics & installation', photo: kevinMondoux },
  { name: 'Scott Gass', role: 'Driver & Warehouse Coordinator', team: 'Logistics & installation' },
  { name: 'Ben Smith', role: 'Senior Fabrication Designer', team: 'Design', photo: benSmith },
  { name: 'Vince Marcello', role: 'Senior Graphic Designer', team: 'Design', photo: vinceMarcello },
  { name: 'Jareen Evicner', role: 'Graphic Designer', team: 'Design', photo: jareenEvicner },
  { name: 'Sabrina Tamburini', role: 'Graphic Designer', team: 'Design' },
  { name: 'Lisa Dib', role: 'Junior Graphic Designer', team: 'Design' },
  { name: 'Nick Krula', role: 'Build Supervisor', team: 'Build', photo: nickKrula },
  { name: 'Matt Sharp', role: 'Senior Build & Infield Specialist', team: 'Build' },
  { name: 'Dakota Smith', role: 'Build Coordinator', team: 'Build', photo: dakotaSmith },
  { name: 'Chris Mercer', role: 'Production Manager', team: 'Production' },
  { name: 'Jinglo Bertil', role: 'Production Specialist', team: 'Production', photo: jingloBertil },
  { name: 'Gavin So', role: 'Print Operator', team: 'Production' },
  { name: 'David Smulowitz', role: 'Chief Operating Officer', team: 'Florida', photo: davidSmulowitz },
  { name: 'Eric Cofer', role: 'Project & Logistics Manager', team: 'Florida', photo: ericCofer },
]

export const TEAM_GROUPS = [
  'Leadership & client service',
  'Logistics & installation',
  'Design',
  'Build',
  'Production',
  'Florida',
] as const satisfies readonly TeamMember['team'][]
