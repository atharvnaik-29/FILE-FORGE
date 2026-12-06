import streamlit as st
from pathlib import Path

st.set_page_config(page_title="File Manager", page_icon="📁", layout="centered")

st.title("📁 File Manager")
st.caption("Create, read, update and delete text files from the folder this app runs in.")

# ---------- sidebar ----------
menu = st.sidebar.radio(
    "Choose an operation",
    ["Create", "Read", "Update", "Delete"],
)

st.sidebar.divider()
st.sidebar.subheader("Files in this folder")
existing = sorted(p.name for p in Path(".").iterdir() if p.is_file())
if existing:
    for f in existing:
        st.sidebar.text(f"• {f}")
else:
    st.sidebar.write("No files yet.")


# ---------- CREATE ----------
def create_ui():
    st.subheader("➕ Create a file")
    with st.form("create_form", clear_on_submit=True):
        name = st.text_input("File name", placeholder="example.txt")
        data = st.text_area("File content", height=200)
        submitted = st.form_submit_button("Create file")

    if submitted:
        if not name.strip():
            st.warning("Please enter a file name.")
            return
        path = Path(name.strip())
        try:
            if path.exists():
                st.error("Invalid file or a file with this name already exists.")
            else:
                with open(path, "w") as f:
                    f.write(data)
                st.success("File created successfully.")
        except Exception as err:
            st.error(f"Error occurred: {err}")


# ---------- READ ----------
def read_ui():
    st.subheader("📖 Read a file")
    if not existing:
        st.info("No files to read yet.")
        return
    name = st.selectbox("Select a file", existing)
    if st.button("Read file"):
        path = Path(name)
        try:
            if path.exists():
                st.text_area("Content", path.read_text(), height=250)
            else:
                st.error("The file does not exist.")
        except Exception as err:
            st.error(f"Error occurred: {err}")


# ---------- UPDATE ----------
def update_ui():
    st.subheader("✏️ Update a file")
    if not existing:
        st.info("No files to update yet.")
        return

    name = st.selectbox("Select a file", existing)
    path = Path(name)

    action = st.radio("Operation", ["Rename", "Append", "Overwrite"], horizontal=True)

    if action == "Rename":
        with st.form("rename_form"):
            new_name = st.text_input("New file name")
            ok = st.form_submit_button("Rename")
        if ok:
            if not new_name.strip():
                st.warning("Please enter a new name.")
            elif Path(new_name.strip()).exists():
                st.error("A file with this name already exists, enter another name.")
            else:
                try:
                    path.rename(new_name.strip())
                    st.success("Name changed successfully.")
                    st.rerun()
                except Exception as err:
                    st.error(f"Error occurred: {err}")

    elif action == "Append":
        with st.form("append_form", clear_on_submit=True):
            data = st.text_area("Text to append", height=150)
            ok = st.form_submit_button("Append")
        if ok:
            try:
                with open(path, "a") as f:
                    f.write("\n" + data)
                st.success("Data appended successfully.")
            except Exception as err:
                st.error(f"Error occurred: {err}")

    else:  # Overwrite
        with st.form("overwrite_form"):
            data = st.text_area("New content (replaces everything)", height=150)
            confirm = st.checkbox("I understand the old content will be lost")
            ok = st.form_submit_button("Overwrite")
        if ok:
            if not confirm:
                st.warning("Please tick the confirmation box.")
            else:
                try:
                    with open(path, "w") as f:
                        f.write(data)
                    st.success("Data overwritten successfully.")
                except Exception as err:
                    st.error(f"Error occurred: {err}")


# ---------- DELETE ----------
def delete_ui():
    st.subheader("🗑️ Delete a file")
    if not existing:
        st.info("No files to delete yet.")
        return
    name = st.selectbox("Select a file", existing)
    confirm = st.checkbox(f"Yes, permanently delete '{name}'")
    if st.button("Delete file", type="primary"):
        if not confirm:
            st.warning("Please tick the confirmation box first.")
            return
        path = Path(name)
        try:
            if path.exists():
                path.unlink()
                st.success("File deleted successfully.")
                st.rerun()
            else:
                st.error("No file is present with this name.")
        except Exception as err:
            st.error(f"Error occurred: {err}")


if menu == "Create":
    create_ui()
elif menu == "Read":
    read_ui()
elif menu == "Update":
    update_ui()
else:
    delete_ui()