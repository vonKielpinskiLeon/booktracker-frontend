<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import BuchListe from './components/BuchListe.vue'

interface Buch {
  id: number
  titel: string
  autor: string
  bewertung: number
  status: string
}

const buecher = ref<Buch[]>([])
const titel = ref('')
const autor = ref('')
const bewertung = ref()
const baseURL = import.meta.env.VITE_BACKEND_BASE_URL
const bearbeitungsId = ref<number | null>(null)
const suchbegriff = ref('')
const sortierung = ref('standard')
const statusFilter = ref('alle')
const status = ref('Wunschliste')

onMounted(async () => {
  try {
    const response = await fetch(baseURL + '/')
    buecher.value = await response.json()
  } catch (error) {
    console.error('Fehler beim Laden der Bücher: ', error)
  }
})

async function createBuch() {
  const neuesBuch = {
    titel: titel.value,
    autor: autor.value,
    bewertung: bewertung.value,
    status: status.value,
  }

  try {
    const response = await fetch(baseURL + '/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(neuesBuch),
    })
    const gespeichertesBuch = await response.json()
    buecher.value.push(gespeichertesBuch)

    titel.value = ''
    autor.value = ''
    bewertung.value = null
    status.value = 'Wunschliste'
  } catch (error) {
    console.error('Fehler beim Speichern:', error)
  }
}

async function updateBuch() {
  const aktualisierteDaten = {
    titel: titel.value,
    autor: autor.value,
    bewertung: bewertung.value,
    status: status.value,
  }

  try {
    const response = await fetch(`${baseURL}/${bearbeitungsId.value}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(aktualisierteDaten),
    })

    if (response.ok) {
      const aktualisiertesBuch = await response.json()
      const index = buecher.value.findIndex((b) => b.id === bearbeitungsId.value)
      if (index !== -1) {
        buecher.value[index] = aktualisiertesBuch
      }
      cancelEdit()
    } else {
      console.error('Fehler beim Aktualisieren:', response.status)
    }
  } catch (error) {
    console.error('Fehler beim Aktualisieren:', error)
  }
}

function startEdit(buch: Buch) {
  bearbeitungsId.value = buch.id
  titel.value = buch.titel
  autor.value = buch.autor
  bewertung.value = buch.bewertung
  status.value = buch.status || 'Wunschliste'
}

function cancelEdit() {
  bearbeitungsId.value = null
  titel.value = ''
  autor.value = ''
  bewertung.value = null
  status.value = 'Wunschliste'
}

function handleSubmit() {
  if (bearbeitungsId.value !== null) {
    updateBuch()
  } else {
    createBuch()
  }
}

async function deleteBuch(id: number) {
  const response = await fetch(`${baseURL}/${id}`, {
    method: 'DELETE',
  })
  if (response.ok) {
    buecher.value = buecher.value.filter((buch) => buch.id !== id)
  } else {
    console.error('Fehler beim Löschen des Buches:', response.status)
  }
}

const gefilterteBuecher = computed(() => {
  const suche = suchbegriff.value.toLowerCase().trim()
  let ergebnis = buecher.value.filter((buch) => {
    const textPasst =
      !suche || buch.titel.toLowerCase().includes(suche) || buch.autor.toLowerCase().includes(suche)

    const statusPasst = statusFilter.value === 'alle' || buch.status === statusFilter.value

    return textPasst && statusPasst
  })

  ergebnis = [...ergebnis].sort((a, b) => {
    if (sortierung.value === 'bewertung-desc') {
      return b.bewertung - a.bewertung
    } else if (sortierung.value === 'bewertung-asc') {
      return a.bewertung - b.bewertung
    } else if (sortierung.value === 'titel') {
      return a.titel.localeCompare(b.titel)
    } else if (sortierung.value === 'autor') {
      return a.autor.localeCompare(b.autor)
    }
    return a.id - b.id
  })

  return ergebnis
})
</script>

<template>
  <main>
    <h1>Booktracker</h1>

    <form @submit.prevent="handleSubmit()">
      <input v-model="titel" type="text" placeholder="Buchtitel" required />
      <input v-model="autor" type="text" placeholder="Autor" required />
      <input
        v-model="bewertung"
        type="number"
        placeholder="Bewertung"
        min="1"
        max="5"
        style="width: 100px"
        required
      />
      <select v-model="status">
        <option value="Wunschliste">Wunschliste</option>
        <option value="Lese ich gerade">Lese ich gerade</option>
        <option value="Gelesen">Gelesen</option>
      </select>
      <button type="submit">
        {{ bearbeitungsId !== null ? 'Änderungen speichern' : 'Buch speichern' }}
      </button>
      <button v-if="bearbeitungsId !== null" type="button" @click="cancelEdit">Abbrechen</button>
    </form>

    <div>
      <input v-model="suchbegriff" type="text" placeholder="Nach Titel oder Autor suchen..." />
      <button v-if="suchbegriff" type="button" @click="suchbegriff = ''">Zurücksetzen</button>

      <select v-model="sortierung">
        <option value="standard">Sortieren: Standard (Hinzugefügt)</option>
        <option value="bewertung-desc">Beste Bewertung zuerst</option>
        <option value="bewertung-asc">Schlechteste Bewertung zuerst</option>
        <option value="titel">Titel (A–Z)</option>
        <option value="autor">Autor (A–Z)</option>
      </select>
      <select v-model="statusFilter">
        <option value="alle">Status: Alle</option>
        <option value="Wunschliste">Wunschliste</option>
        <option value="Lese ich gerade">Lese ich gerade</option>
        <option value="Gelesen">Gelesen</option>
      </select>
    </div>

    <BuchListe :buecher="gefilterteBuecher" @delete-buch="deleteBuch" @edit-buch="startEdit" />
  </main>
</template>

<style scoped></style>
