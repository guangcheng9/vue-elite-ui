<script>
import EliDatePicker from '../../eli-date-picker/eli-date-picker.vue'
import { createBusinessComponent } from '../../shared/business.js'
import { presets } from './rmb-date-picker-presets.js'

export default createBusinessComponent({
  name: 'EliRmbDatePicker', key: 'rmbDatePicker', base: EliDatePicker, presets,
  extra: 'datePickerProps',
  allowed: ['mode', 'title', 'placeholder', 'minDate', 'maxDate', 'disabled'],
  methods: ['open', 'cancel', 'reload'],
})
</script>
