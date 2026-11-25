// Contenido del popup de un restaurante. Se arma con el DOM (textContent) para que lo que
// escriba el usuario nunca se interprete como HTML. Tiene dos modos: ver y editar ahí mismo.

export function stars(value) {
  const full = Math.round(value);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

export function ratingText(place) {
  if (place.avgRating === null || place.avgRating === undefined) return "Sin reseñas todavía";
  const plural = place.reviewsCount === 1 ? "reseña" : "reseñas";
  return `${stars(place.avgRating)} ${place.avgRating} (${place.reviewsCount} ${plural})`;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Los botones del popup cambian el contenido del popup (y por eso se quitan del DOM al hacer clic).
// Si el clic sigue subiendo hasta el mapa, Leaflet ya no encuentra el botón dentro del popup,
// cree que fue un clic en el mapa: cierra el popup y deja un pin nuevo. stopPropagation lo evita.
function onClick(button, handler) {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    handler(event);
  });
}

function field(labelText, input) {
  const group = el("div", "popup-field");
  group.append(el("label", "", labelText), input);
  return group;
}

export function buildPlacePopup(place, categories, { onSave, onDelete }) {
  const root = el("div", "popup-content");
  const [lng, lat] = place.location.coordinates;

  function showView() {
    root.replaceChildren();

    const actions = el("div", "popup-actions");
    const editButton = el("button", "button button-primary button-small", "Editar");
    const deleteButton = el("button", "button button-danger button-small", "Eliminar");
    editButton.type = "button";
    deleteButton.type = "button";
    onClick(editButton, showEdit);
    onClick(deleteButton, () => {
      if (confirm(`¿Seguro que deseas eliminar "${place.name}"? También se borrarán sus reseñas y platillos.`)) {
        onDelete(place.id);
      }
    });
    actions.append(editButton, deleteButton);

    root.append(
      el("h3", "", place.name),
      el("p", "popup-rating", ratingText(place)),
      el("p", "", `${place.category?.name || "Sin categoría"} · ${place.priceRange}`),
      el("p", "", place.description),
      el("p", "coordinates-text", `Registrado por ${place.createdBy?.name || "—"} · ${lat}, ${lng}`),
      actions
    );
  }

  function showEdit() {
    root.replaceChildren();

    const name = el("input");
    name.type = "text";
    name.maxLength = 80;
    name.value = place.name;

    const description = el("textarea");
    description.rows = 3;
    description.maxLength = 250;
    description.value = place.description;

    const category = el("select");
    for (const item of categories) {
      const option = el("option", "", item.name);
      option.value = item.id;
      category.append(option);
    }
    category.value = place.category?.id || "";

    const price = el("select");
    for (const value of ["$", "$$", "$$$"]) {
      const option = el("option", "", value);
      option.value = value;
      price.append(option);
    }
    price.value = place.priceRange;

    const message = el("div", "popup-error");
    message.hidden = true;

    const actions = el("div", "popup-actions");
    const saveButton = el("button", "button button-primary button-small", "Guardar cambios");
    const cancelButton = el("button", "button button-secondary button-small", "Cancelar");
    saveButton.type = "button";
    cancelButton.type = "button";
    onClick(cancelButton, showView);

    onClick(saveButton, async () => {
      if (!name.value.trim() || !description.value.trim() || !category.value) {
        message.textContent = "Completa nombre, descripción y categoría";
        message.hidden = false;
        return;
      }

      message.hidden = true;
      saveButton.disabled = true;
      saveButton.textContent = "Guardando...";

      const ok = await onSave(place.id, {
        name: name.value.trim(),
        description: description.value.trim(),
        category: category.value,
        priceRange: price.value
      });

      // Si salió bien, el mapa se vuelve a dibujar con los datos nuevos
      if (!ok) {
        saveButton.disabled = false;
        saveButton.textContent = "Guardar cambios";
      }
    });

    actions.append(saveButton, cancelButton);

    root.append(
      el("h3", "", "Editar restaurante"),
      field("Nombre", name),
      field("Descripción", description),
      field("Categoría", category),
      field("Precio", price),
      message,
      actions
    );
  }

  showView();
  return root;
}
