<script setup lang="ts">
const { name } = defineProps<{ name: string }>()
</script>

<template>
  <p>Hello, {{ name }}!</p>
</template>
