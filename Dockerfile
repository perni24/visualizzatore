# Non compila nulla: il programma lo prepara build.sh.

FROM alpine:3

# GitHub la usa per collegare l'immagine al repository.
LABEL org.opencontainers.image.source=https://github.com/perni24/visualizzatore

# Eseguibile da chiunque: il container non girerà come root.
COPY --chmod=755 visualizzatore /app/visualizzatore

EXPOSE 8081

ENTRYPOINT ["/app/visualizzatore"]
