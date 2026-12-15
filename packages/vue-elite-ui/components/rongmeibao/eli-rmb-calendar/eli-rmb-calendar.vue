<script>
import EliCalendar from '../../eli-calendar/eli-calendar.vue'
import { createBusinessComponent } from '../../shared/business.js'
import { presets } from './rmb-calendar-presets.js'

export default createBusinessComponent({
  name: 'EliRmbCalendar', key: 'rmbCalendar', base: EliCalendar, presets,
  extra: 'calendarProps',
  allowed: ['mode', 'minDate', 'maxDate', 'disabled'],
  methods: ['reload'],
})
</script>
