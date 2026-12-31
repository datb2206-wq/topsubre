/** Lưu dữ liệu thành file trên máy của khách. */
export function downloadFile(fileName: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Chờ một lúc rồi mới giải phóng, vì có trình duyệt bắt đầu tải chậm hơn lệnh click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
