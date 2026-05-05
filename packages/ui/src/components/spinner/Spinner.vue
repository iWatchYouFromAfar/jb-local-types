<template>
  <h2>Spinner component</h2>
  <p v-if="props.foo">{{ props.foo }}</p>
  <p v-if="props.bar">{{ props.bar }}</p>
</template>

<script setup lang="ts">
import type { ISpinnerProps } from "./Spinner";

const props = defineProps<ISpinnerProps>()
</script>