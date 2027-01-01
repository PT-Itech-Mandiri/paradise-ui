<x-pd.code-lock name="release-code" label="Type 2468 to release the payment" right="Released" />
<script>
  // Ask your server here. Comparing in the browser, as this example does, gives the code away.
  document
    .getElementById("release-code")
    .closest(".pd-lock")
    .addEventListener("pd:check", (e) => e.detail.answer(e.detail.code === "2468"));
</script>
