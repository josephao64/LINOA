export function useToast() {
  const message = useState<string>('linoa-toast-msg', () => '')
  const visible = useState<boolean>('linoa-toast-visible', () => false)
  let timer: ReturnType<typeof setTimeout> | null = null

  function show(text: string, durationMs = 3500) {
    message.value = text
    visible.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      visible.value = false
    }, durationMs)
  }

  return { message, visible, show }
}
