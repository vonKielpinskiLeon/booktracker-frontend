<script setup lang="ts">
interface Buch {
  id: number
  titel: string
  autor: string
  bewertung: number
  status: string
}

defineProps<{
  buecher: Buch[]
}>()

const emit = defineEmits<{
  (e: 'delete-buch', id: number): void
  (e: 'edit-buch', buch: Buch): void
}>()
</script>

<template>
  <div>
    <h2>Meine Bücher</h2>
    <ul>
      <li v-for="buch in buecher" :key="buch.id">
        {{ buch.titel }} von {{ buch.autor }} ({{ buch.bewertung }}/5 Sternen)
        <span v-if="buch.status"> – [{{ buch.status }}]</span>
        <button @click="emit('edit-buch', buch)">Bearbeiten</button>
        <button @click="emit('delete-buch', buch.id)">Löschen</button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
ul {
  list-style-type: none;
  padding: 0;
}

li {
  padding: 15px;
  margin-bottom: 15px;
  background-color: #223;
}
</style>
