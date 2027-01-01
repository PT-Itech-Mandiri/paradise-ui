<x-pd.hold-button done="Deleted">Hold to delete</x-pd.hold-button>
<script>
  document.addEventListener("pd:confirm", (event) => {
    if (event.target.matches(".pd-hold")) Paradise.toast({ title: "SO-1042 is deleted" });
  });
</script>
