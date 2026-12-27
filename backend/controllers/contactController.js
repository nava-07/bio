import Contact from "../models/Contact.js";

// @desc    Submit contact message
// @route   POST /api/contacts
// @access  Public
export const createContact = async (req, res) => {
  try {
    const { name, email, message, subject, rating, website } = req.body || {};
    if (
      website ||
      [name, email, subject, message].some(
        (s, i) =>
          typeof s !== "string" ||
          !s.trim() ||
          s.length > [100, 254, 150, 4000][i],
      ) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      /[\r\n]/.test(subject + name)
    ) {
      return res
        .status(400)
        .json({ message: "Check your name, email, subject and message." });
    }
    await Contact.create({
      name,
      email,
      subject,
      message,
      rating: Number(rating) || 0,
    });
    const { RESEND_API_KEY, MAIL_FROM, MAIL_TO } = process.env;
    if (RESEND_API_KEY && MAIL_FROM && MAIL_TO) {
      try {
        const result = await fetch("https://api.resend.com/emails", {
          method: "POST",
          signal: AbortSignal.timeout(5000),
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: MAIL_FROM,
            to: MAIL_TO,
            reply_to: email,
            subject: `Portfolio: ${subject}`,
            text: `${name} <${email}>\n\n${message}`,
          }),
        });
        if (!result.ok) console.warn("Notification rejected:", result.status);
      } catch {
        console.warn("Notification unavailable");
      }
    }
    res.status(201).json({ message: "Message received." });
  } catch (error) {
    res.status(503).json({ message: "Message not saved. Please try email." });
  }
};

// @desc    Get all messages
// @route   GET /api/contacts
// @access  Private/Admin
export const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({}).sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark a message as read
// @route   PUT /api/contacts/:id
// @access  Private/Admin
export const markContactRead = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (contact) {
      contact.read = true;
      const updatedContact = await contact.save();
      res.json(updatedContact);
    } else {
      res.status(404).json({ message: "Message not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a message
// @route   DELETE /api/contacts/:id
// @access  Private/Admin
export const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (contact) {
      await Contact.deleteOne({ _id: contact._id });
      res.json({ message: "Message removed" });
    } else {
      res.status(404).json({ message: "Message not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
