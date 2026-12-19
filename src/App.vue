<script setup lang="ts">
import { onMounted, ref } from 'vue'
import BuchListe from './components/BuchListe.vue'

interface Buch {
  id?: number
  titel: string
  autor: string
  bewertung: number
}

const buecher = ref<Buch[]>([])
const titel = ref('')
const autor = ref('')
const bewertung = ref()
const baseURL = import.meta.env.VITE_BACKEND_BASE_URL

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
  } catch (error) {
    console.error('Fehler beim Speichern:', error)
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
</script>

<template>
  <main>
    <h1>Booktracker</h1>

    <form @submit.prevent="createBuch">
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
      <button type="submit">Buch speichern</button>
    </form>

    <BuchListe :buecher="buecher" @delete-buch="deleteBuch" />
  </main>
</template>

<style scoped></style>
