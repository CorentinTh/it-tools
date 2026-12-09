<script setup lang="ts">
import { Send } from '@vicons/tabler';
import {
  type SmtpSecurity,
  type SmtpTestResult,
  defaultPorts,
  isValidEmail,
  testConnection,
} from './smtp-tester.service';

const securities: Record<string, SmtpSecurity> = {
  'Auto': 'auto',
  'None': 'none',
  'SSL': 'ssl',
  'TLS': 'tls',
  'TLS when available': 'tlswa',
};

const security = ref<keyof typeof securities>('Auto');
const server = ref('');
const port = ref<number | null>(587);
const username = ref('');
const password = ref('');
const sender = ref('');
const recipient = ref('');
const sendTestEmail = ref(false);
const showLogs = ref(false);

const loading = ref(false);
const result = ref<SmtpTestResult | null>(null);
const liveLog = ref<string[]>([]);
const logEl = ref<HTMLElement | null>(null);

// Keep the newest log line in view while lines stream in.
watch(() => liveLog.value.length, () => nextTick(() => {
  if (logEl.value) {
    logEl.value.scrollTop = logEl.value.scrollHeight;
  }
}));

// When the security mode changes, switch to its usual port,
// but only if the user hasn't typed a custom port.
watch(security, (newSecurity, oldSecurity) => {
  const oldDefault = defaultPorts[securities[oldSecurity]];
  if (port.value === null || port.value === oldDefault) {
    port.value = defaultPorts[securities[newSecurity]];
  }
});

// Clear the previous result as soon as any setting changes.
watch([server, port, security, username, password, sendTestEmail, sender, recipient], () => {
  result.value = null;
  liveLog.value = [];
});

// Empty is allowed here; the submit button stays disabled until both are valid.
const emailRules = [{ message: 'Invalid email address', validator: (value: string) => !value || isValidEmail(value) }];

const canSubmit = computed(() => {
  const baseOk = Boolean(server.value.trim() && port.value && security.value && username.value.trim() && password.value);
  const emailOk = !sendTestEmail.value
    || (isValidEmail(sender.value) && isValidEmail(recipient.value));
  return baseOk && emailOk && !loading.value;
});

async function runTest() {
  if (!canSubmit.value) {
    return;
  }

  loading.value = true;
  result.value = null;
  liveLog.value = [];

  try {
    result.value = await testConnection({
      server: server.value,
      port: port.value ?? 0,
      security: securities[security.value],
      username: username.value,
      password: password.value,
      sendTestEmail: sendTestEmail.value,
      sender: sender.value,
      recipient: recipient.value,
    }, { onLog: line => liveLog.value.push(line) });
  }
  finally {
    loading.value = false;
  }
}
</script>

<template>
  <div>
    SMTP connection details
    <c-card mt-4>
      <n-grid cols="4" x-gap="12">
        <n-gi span="2">
          <c-input-text v-model:value="server" placeholder="smtp.example.com" label="Server" autofocus raw-text />
        </n-gi>
        <n-gi span="1">
          <n-form-item label="Port">
            <n-input-number v-model:value="port" :min="1" :max="65535" :show-button="false" mt-0.5 />
          </n-form-item>
        </n-gi>
        <n-gi span="1">
          <c-select v-model:value="security" searchable label="Security" :options="Object.keys(securities)" />
        </n-gi>
        <n-gi span="2">
          <c-input-text v-model:value="username" placeholder="" label="Username" raw-text />
        </n-gi>
        <n-gi span="2">
          <c-input-text v-model:value="password" placeholder="" label="Password" type="password" raw-text clearable />
        </n-gi>
        <n-gi span="4" my-4>
          <n-checkbox v-model:checked="sendTestEmail">
            Send test email
          </n-checkbox> <br>
          <small> Enable to send a test email after successful connection</small>
        </n-gi>
        <n-gi v-if="sendTestEmail" span="2">
          <c-input-text
            v-model:value="sender"
            placeholder="me@example.com"
            label="Sender"
            raw-text
            :validation-rules="emailRules"
          />
          <small>Email address to send from</small>
        </n-gi>
        <n-gi v-if="sendTestEmail" span="2">
          <c-input-text
            v-model:value="recipient"
            placeholder="you@example.com"
            label="Recipient"
            raw-text
            :validation-rules="emailRules"
          />
          <small>Email address to send to</small>
        </n-gi>
        <n-gi span="4" mt-4>
          <n-checkbox v-model:checked="showLogs">
            See logs
          </n-checkbox> <br>
          <small> Show each step of the SMTP session with timings</small>
        </n-gi>
        <n-gi v-if="showLogs && liveLog.length" span="4" mt-4>
          <pre ref="logEl" class="smtp-log">{{ liveLog.join('\n') }}</pre>
        </n-gi>
        <n-gi v-if="result" span="4" mt-4>
          <n-alert :type="result.success ? 'success' : 'error'" :bordered="false" class="smtp-result">
            {{ result.message }}
          </n-alert>
        </n-gi>
        <n-gi span="4" my-4>
          <c-button :disabled="!canSubmit" @click="runTest()">
            <n-spin v-if="loading" :size="14" mr-2 />
            <n-icon v-else :component="Send" mr-2 />
            {{ loading ? 'Testing…' : (sendTestEmail ? 'Test connection & send email' : 'Test Connection') }}
          </c-button>
        </n-gi>
      </n-grid>
    </c-card>
  </div>
</template>

<style lang="less" scoped>
.smtp-log {
  margin: 0;
  padding: 8px 12px;
  border-radius: 4px;
  background: rgba(127, 127, 127, 0.1);
  max-height: 240px;
  overflow: auto;
  font-size: 12px;
  white-space: pre-wrap;
}
.smtp-result {
  font-size: 13px;

  :deep(.n-alert-body) {
    padding: 6px 12px 6px 40px;
  }

  :deep(.n-alert__icon) {
    margin: 7px 0 0 12px;
    width: 18px;
    height: 18px;
    font-size: 18px;
  }
}
</style>
