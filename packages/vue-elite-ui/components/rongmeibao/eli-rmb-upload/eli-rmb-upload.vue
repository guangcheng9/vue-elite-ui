<script>
import EliUpload from '../../eli-upload/eli-upload.vue'
import { createBusinessComponent } from '../../shared/business.js'
import { presets } from './rmb-upload-presets.js'

export default createBusinessComponent({
  name: 'EliRmbUpload', key: 'rmbUpload', base: EliUpload, presets,
  extra: 'uploadProps',
  allowed: ['maxCount', 'maxSize', 'mediaType', 'accept', 'capture', 'multiple', 'disabled'],
  methods: ['choose', 'add', 'getStatus'],
})
</script>
