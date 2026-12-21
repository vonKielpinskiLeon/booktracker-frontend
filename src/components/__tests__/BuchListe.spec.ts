import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BuchListe from '../BuchListe.vue'

describe('BuchListe.vue', () => {
  it('rendert eine Liste von Büchern korrekt', () => {
    const testBuecher = [
      { id: 1, titel: 'Dune', autor: 'Frank Herbert', bewertung: 5 },
      { id: 2, titel: 'Harry Potter', autor: 'J.K. Rowling', bewertung: 4 },
      { id: 1, titel: '...', autor: '...', bewertung: 5, status: 'Gelesen' },
    ]

    const wrapper = mount(BuchListe, {
      props: { buecher: testBuecher },
    })

    expect(wrapper.text()).toContain('Dune')
    expect(wrapper.text()).toContain('Frank Herbert')
    expect(wrapper.text()).toContain('Harry Potter')
    expect(wrapper.text()).toContain('4/5')
  })

  it('rendert die Überschrift auch bei leerer Liste', () => {
    const wrapper = mount(BuchListe, {
      props: { buecher: [] },
    })

    expect(wrapper.text()).toContain('Meine Bücher')
  })
})


