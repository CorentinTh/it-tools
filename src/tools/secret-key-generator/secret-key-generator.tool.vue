<script setup lang="ts">
import { NRadioButton, NRadioGroup } from 'naive-ui';
import { computed, ref, shallowRef, watch } from 'vue';
import { useCopy } from '@/composable/copy';
import { encodeKey, encodings, generateKey, sizes } from './secret-key-generator.service';

const bits = ref<(typeof sizes)[number]>(256);
const encoding = ref<(typeof encodings)[number]>('Hex');
const docker = ref(false);
const bytes = shallowRef(generateKey(bits.value));

function regenerate() {
  bytes.value = generateKey(bits.value);
}

watch(bits, regenerate);

const output = computed(() => (docker.value ? 'SECRET_KEY=' : '') + encodeKey(bytes.value, encoding.value));
const { copy } = useCopy({ source: output, text: 'Key copied to clipboard' });
</script>

<template>
  <n-card>
    <n-space vertical>
      <n-form-item label="Key size (bits)">
        <n-radio-group v-model:value="bits">
          <n-radio-button v-for="size in sizes" :key="size" :value="size">
            {{ size }}
          </n-radio-button>
        </n-radio-group>
      </n-form-item>
      <n-form-item label="Encoding">
        <n-radio-group v-model:value="encoding">
          <n-radio-button v-for="format in encodings" :key="format" :value="format">
            {{ format }}
          </n-radio-button>
        </n-radio-group>
      </n-form-item>
      <n-checkbox v-model:checked="docker"> Docker .env (SECRET_KEY=…) </n-checkbox>
      <n-input :value="output" type="textarea" readonly autosize spellcheck="false" autocomplete="off" />
      <n-space justify="center">
        <n-button @click="copy()"> Copy </n-button>
        <n-button @click="regenerate"> Generate new key </n-button>
      </n-space>
    </n-space>
  </n-card>
</template>
