<script setup lang="ts">
import { convertYamlToToml, isYamlValid } from './yaml-to-toml.service';
import type { UseValidationRule } from '@/composable/validation';

const rules: UseValidationRule<string>[] = [
  {
    validator: isYamlValid,
    message: 'Provided YAML is not valid.',
  },
];
</script>

<template>
  <format-transformer
    input-label="Your YAML"
    input-placeholder="Paste your YAML here..."
    output-label="TOML from your YAML"
    output-language="toml"
    :input-validation-rules="rules"
    :transformer="convertYamlToToml"
  />
</template>
