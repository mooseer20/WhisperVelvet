function generateUniqueId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}

const DEFAULT_PROFILE_AVATAR = 'assets/images/defav.jpeg';

function normalizeAvatarPath(path) {
    const value = typeof path === 'string' ? path.trim() : '';
    if (!value) return DEFAULT_PROFILE_AVATAR;

    // Keep uploaded/data-backed avatars intact; normalize catalog paths after
    // the images directory moved under frontend/assets/images.
    if (/^(data:|blob:)/i.test(value)) return value;

    const cleanPath = value.replace(/\\/g, '/').split(/[?#]/, 1)[0];
    const filename = cleanPath.split('/').filter(Boolean).pop();
    return filename ? `assets/images/${filename}` : DEFAULT_PROFILE_AVATAR;
}

function getProfiles() {
    const profilesJSON = localStorage.getItem('userProfiles');
    if (!profilesJSON) return [];

    try {
        const profiles = JSON.parse(profilesJSON);
        if (!Array.isArray(profiles)) return [];
        return profiles.map(profile => ({
            ...profile,
            avatarPath: normalizeAvatarPath(profile.avatarPath)
        }));
    } catch (error) {
        console.error('Could not read saved profiles:', error);
        return [];
    }
}

function saveProfiles(profiles) {
    localStorage.setItem('userProfiles', JSON.stringify(profiles));
}

function addOrUpdateProfile(profile) {
    let profiles = getProfiles();
    
    profile.lastModified = new Date().toISOString(); 

    if (profile.id) {
        const index = profiles.findIndex(p => p.id === profile.id);
        if (index !== -1) {
            profiles[index] = profile;
        } else {
            profile.id = generateUniqueId();
            profiles.push(profile);
        }
    } else {
        profile.id = generateUniqueId();
        profiles.push(profile);
    }
    saveProfiles(profiles);
}

document.addEventListener('DOMContentLoaded', () => {
    const chooseAvatarBtn = document.getElementById('choose-avatar-btn');
    const avatarModal = document.getElementById('avatar-modal');
    const closeAvatarModal = document.getElementById('close-avatar-modal');
    const avatarGrid = document.getElementById('avatar-grid');
    const currentAvatarImg = document.getElementById('current-avatar-img');
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const profileNameInput = document.getElementById('profileName');
    const editingProfileId = new URLSearchParams(window.location.search).get('id');


    const avatarData = [
        { path: 'assets/images/ejlah.jpeg', name: 'Elliah' },
        { path: 'assets/images/haylel.jpeg', name: 'Hayley' },
        { path: 'assets/images/landon.jpeg', name: 'Landon' },
        { path: 'assets/images/dracula.jpeg', name: 'Dracula' },
        { path: 'assets/images/jacob.jpeg', name: 'Jacob' },
        { path: 'assets/images/bella.jpeg', name: 'Bella' },
        { path: 'assets/images/edward.jpeg', name: 'Edward' },
        { path: 'assets/images/blade.jpeg', name: 'Blade' },
        { path: 'assets/images/carlsie.jpeg', name: 'Carlsie' },
        { path: 'assets/images/jane.jpeg', name: 'Jane' },
        { path: 'assets/images/kol.jpeg', name: 'Kol' },
        { path: 'assets/images/klaus.jpeg', name: 'Klaus' },
    ];

    let selectedAvatar = {
        path: DEFAULT_PROFILE_AVATAR,
        name: 'Default Avatar'
    };

    if (currentAvatarImg) {
        selectedAvatar.path = normalizeAvatarPath(currentAvatarImg.getAttribute('src'));
        selectedAvatar.name = currentAvatarImg.alt;
    }

    if (editingProfileId && currentAvatarImg && profileNameInput) {
        const profiles = getProfiles();
        const profileToEdit = profiles.find(p => p.id === editingProfileId);
        if (profileToEdit) {
            currentAvatarImg.src = normalizeAvatarPath(profileToEdit.avatarPath);
            currentAvatarImg.alt = profileToEdit.avatarName;
            profileNameInput.value = profileToEdit.profileName;
            selectedAvatar.path = normalizeAvatarPath(profileToEdit.avatarPath);
            selectedAvatar.name = profileToEdit.avatarName;
            document.querySelector('.page-title').textContent = 'EDIT PROFILE';
        } else {
            console.warn('Profile not found for editing:', editingProfileId);
        }
    }

    function openModal() {
        if (avatarModal) {
            avatarModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            populateAvatarGrid();
            markCurrentlySelectedAvatar();
        }
    }

    function closeModal() {
        if (avatarModal) {
            avatarModal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    function populateAvatarGrid() {
        if (!avatarGrid) return;
        avatarGrid.innerHTML = '';
        avatarData.forEach(avatar => {
            const avatarItem = document.createElement('div');
            avatarItem.classList.add('avatar-item');
            avatarItem.dataset.avatarPath = avatar.path;

            const avatarImageWrapper = document.createElement('div');
            avatarImageWrapper.classList.add('avatar-image-wrapper');
            
            const img = document.createElement('img');
            img.src = avatar.path;
            img.alt = avatar.name;

            avatarImageWrapper.appendChild(img);

            const nameSpan = document.createElement('span');
            nameSpan.classList.add('avatar-name');
            nameSpan.textContent = avatar.name;

            avatarItem.appendChild(avatarImageWrapper);
            avatarItem.appendChild(nameSpan);
            avatarGrid.appendChild(avatarItem);

            avatarItem.addEventListener('click', () => {
                selectedAvatar.path = avatar.path;
                selectedAvatar.name = avatar.name;

                if (currentAvatarImg) {
                    currentAvatarImg.src = selectedAvatar.path;
                    currentAvatarImg.alt = selectedAvatar.name;
                }
                if (profileNameInput) {
                    profileNameInput.value = selectedAvatar.name;
                }
                closeModal();
            });
        });
    }

    function markCurrentlySelectedAvatar() {
        if (!avatarGrid || !currentAvatarImg) return;
        const avatarItems = avatarGrid.querySelectorAll('.avatar-item');
        avatarItems.forEach(item => {
            if (normalizeAvatarPath(item.dataset.avatarPath) === normalizeAvatarPath(currentAvatarImg.getAttribute('src'))) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
    }

    if (chooseAvatarBtn) {
      chooseAvatarBtn.addEventListener('click', openModal);
    }
    if (closeAvatarModal) {
      closeAvatarModal.addEventListener('click', closeModal);
    }
    if (avatarModal) {
        avatarModal.addEventListener('click', (event) => {
            if (event.target === avatarModal) {
                closeModal();
            }
        });
    }

    if (saveProfileBtn && profileNameInput) {
      saveProfileBtn.addEventListener('click', () => {
          const profileName = profileNameInput.value.trim();
          if (profileName) {
              const newProfile = {
                  id: editingProfileId || generateUniqueId(),
                  profileName: profileName,
                  avatarPath: selectedAvatar.path,
                  avatarName: selectedAvatar.name
              };
              addOrUpdateProfile(newProfile);
              alert(`Profile "${newProfile.profileName}" ${editingProfileId ? 'updated' : 'saved'}!`);
              window.location.href = 'mange.html';
          } else {
              alert('Please enter a profile name.');
          }
      });
    }
});
